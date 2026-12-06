
// ======================================
// PLATAFORMA DE VENTAS INTELIGENTES
// AUTENTICACIÓN Y SESIONES
// ======================================

const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const accessSection = document.getElementById("acceso");
const dashboard = document.getElementById("dashboard");
const userInfo = document.getElementById("userInfo");
const logoutButton = document.getElementById("logoutButton");

// Mostrar u ocultar el panel


async function mostrarPanel(user) {
  document.documentElement.classList.remove("sz-auth-loading");
  document.getElementById("szAuthLoading")?.setAttribute("hidden","");
  if (!user) {
    dashboard.classList.add("hidden");
    accessSection.classList.remove("hidden");
    userInfo.textContent = "";

    empresaActualId = null;
    puedeAdministrarProductos = false;

    productsPanel.classList.add("hidden");

    restablecerCategorias();

    // Limpiar cualquier edición pendiente
    cancelarEdicionProducto();

    // Limpiar información de productos anteriores
    productsList.replaceChildren();

    return;
  }


  accessSection.classList.add("hidden");
  dashboard.classList.remove("hidden");

  userInfo.textContent = "Cargando empresa...";

  try {
    const { data, error } = await supabaseClient
      .from("company_members")
      .select(`
        role,
        companies (
          id,
          name
        )
      `)
      .eq("user_id", user.id);

    if (error) throw error;

    if (!data || data.length === 0) {
      userInfo.textContent =
        "Sesión iniciada: " + user.email +
        ". Todavía no tienes una empresa asignada.";
      return;
    }

    const membership = data[0];
    await cargarEmpresaProductos(user);
    userInfo.textContent =
      "Usuario: " + user.email +
      " | Empresa: " + membership.companies.name +
      " | Rol: " + membership.role;

  } catch (error) {
    console.error("Error al cargar empresa:", error);

    userInfo.textContent =
      "No se pudo cargar la empresa: " + error.message;
  }
}

// Mensajes
function mostrarMensaje(texto, error = false) {
  authMessage.textContent = texto;
  authMessage.style.color = error ? "#ff6b6b" : "#00D6A3";
}

// Iniciar sesión
loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const submitButton = loginForm.querySelector("button");

  submitButton.disabled = true;
  mostrarMensaje("Verificando acceso...");

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      throw error;
    }

    mostrarMensaje("¡Bienvenido!");
    document.getElementById("password").value = "";

  } catch (error) {
    mostrarMensaje(
      error.message || "No fue posible iniciar sesión.",
      true
    );
  } finally {
    submitButton.disabled = false;
  }
});

// Cerrar sesión
logoutButton.addEventListener("click", async function() {
  logoutButton.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      throw error;
    }

    mostrarMensaje("Sesión cerrada correctamente.");

  } catch (error) {
    alert("Error al cerrar sesión: " + error.message);
  } finally {
    logoutButton.disabled = false;
  }
});

// Recuperar sesión al cargar la aplicación
async function comprobarSesion() {
  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) {
      throw error;
    }

    mostrarPanel(data.session?.user || null);

  } catch (error) {
    console.error("Error al comprobar sesión:", error);
  }
}

// Escuchar cambios de autenticación
supabaseClient.auth.onAuthStateChange(
  function(event, session) {
    setTimeout(() => mostrarPanel(session?.user || null), 0);
  }
);

// La sesión inicial se recupera mediante INITIAL_SESSION.

// ======================================
// INF3X - MÓDULO DE PRODUCTOS
// ======================================

let empresaActualId = null;
let puedeAdministrarProductos = false;

const productsPanel = document.getElementById("productsPanel");
const productForm = document.getElementById("productForm");
const productMessage = document.getElementById("productMessage");
const productsList = document.getElementById("productsList");

const productCategory = document.getElementById("productCategory");
const newProductCategory = document.getElementById("newProductCategory");
const addProductCategory = document.getElementById("addProductCategory");
const categoryMessage = document.getElementById("categoryMessage");
let categoriasProducto = new Map();
let revisionCategorias = 0;

function agregarOpcionCategoria(categoria) {
  const opcion = document.createElement("option");
  opcion.value = categoria.id;
  opcion.textContent = categoria.name;
  productCategory.append(opcion);
  categoriasProducto.set(categoria.id, categoria.name);
}

function restablecerCategorias() {
  revisionCategorias++;
  categoriasProducto = new Map();
  productCategory.options.length = 1;
  productCategory.value = "";
  productCategory.disabled = true;
  addProductCategory.disabled = true;
  newProductCategory.value = "";
  categoryMessage.textContent = "";
}

async function cargarCategorias(empresaId) {
  const revision = revisionCategorias;
  const { data, error } = await supabaseClient.from("categories")
    .select("id,name").eq("company_id", empresaId).order("name");
  if (empresaActualId !== empresaId || revision !== revisionCategorias) return;
  if (error) {
    categoryMessage.textContent = "No se pudieron cargar las categorías.";
    return;
  }
  data.forEach(agregarOpcionCategoria);
  productCategory.disabled = false;
  addProductCategory.disabled = false;
}

newProductCategory.addEventListener("keydown", function(event) {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    addProductCategory.click();
  }
});

addProductCategory.addEventListener("click", async function() {
  const empresaId = empresaActualId;
  const nombre = newProductCategory.value.trim();
  if (!empresaId || !puedeAdministrarProductos || addProductCategory.disabled) return;
  if (!nombre) {
    categoryMessage.textContent = "Escribe el nombre de la categoría.";
    return;
  }
  const productoId = productoEditandoId;
  const revision = revisionCategorias;
  addProductCategory.disabled = true;
  try {
    const { data, error } = await supabaseClient.from("categories")
      .insert({ company_id: empresaId, name: nombre }).select("id,name").single();
    if (empresaActualId !== empresaId || revision !== revisionCategorias) return;
    if (error) {
      categoryMessage.textContent = error.code === "23505"
        ? "Ya existe una categoría con ese nombre."
        : "No se pudo crear la categoría.";
      return;
    }
    agregarOpcionCategoria(data);
    if (productoEditandoId === productoId &&
        !productForm.querySelector('button[type="submit"]').disabled) {
      productCategory.value = data.id;
    }
    newProductCategory.value = "";
    categoryMessage.textContent = "Categoría creada.";
  } catch {
    if (revision === revisionCategorias) categoryMessage.textContent = "No se pudo crear la categoría.";
  } finally {
    if (empresaActualId === empresaId && revision === revisionCategorias) {
      addProductCategory.disabled = false;
    }
  }
});

function mensajeProducto(texto, error = false) {
  productMessage.textContent = texto;
  productMessage.style.color = error ? "#ff6b6b" : "#00D6A3";
}

// Consultar empresa y permisos del usuario
async function cargarEmpresaProductos(user) {
  empresaActualId = null;
  puedeAdministrarProductos = false;
  productsPanel.classList.add("hidden");
  restablecerCategorias();

  if (!user) return;

  const { data, error } = await supabaseClient
    .from("company_members")
    .select("company_id, role")
    .eq("user_id", user.id)
    .in("role", ["owner", "admin"]);

  if (error) {
    console.error("Error de permisos:", error);
    return;
  }

  if (!data || data.length === 0) return;

  empresaActualId = data[0].company_id;
  puedeAdministrarProductos = true;

  productsPanel.classList.remove("hidden");

  await cargarCategorias(empresaActualId);
  await cargarProductos();
}

// Guardar producto
productForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  if (!empresaActualId || !puedeAdministrarProductos) {
    mensajeProducto("No tienes permisos para registrar productos.", true);
    return;
  }

  const boton = productForm.querySelector('button[type="submit"]');

  const nombre = document.getElementById("productName").value.trim();
  const descripcion = document.getElementById("productDescription").value.trim();
  const sku = document.getElementById("productSku").value.trim();
  const precioTexto = document.getElementById("productPrice").value;
  const stockTexto = document.getElementById("productStock").value;
  const estado = document.getElementById("productStatus").value;

  const precio = Number(precioTexto);
  const stock = Number(stockTexto);

  if (
    !nombre ||
    precioTexto === "" ||
    stockTexto === "" ||
    !Number.isFinite(precio) ||
    precio < 0 ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    !["draft", "active"].includes(estado)
  ) {
    mensajeProducto("Revisa los datos del producto.", true);
    return;
  }

  if (boton.disabled) return;

  const empresaId = empresaActualId;
  const estabaEditando = Boolean(productoEditandoId);
  const productoId = productoEditandoId || crypto.randomUUID();
  const archivos = [...imagenesSeleccionadas];

  boton.disabled = true;
  cancelEditButton.disabled = true;
  productImagesInput.disabled = true;
  productsList.inert = true;
  mensajeProducto("Guardando producto...");

  try {
    const datosProducto = {
      name: nombre,
      description: descripcion || null,
      sku: sku || null,
      price: precio,
      stock,
      status: estado
    };

    if (!productCategory.disabled) {
      const categoria = productCategory.value;
      if (categoria && !categoriasProducto.has(categoria)) {
        throw new Error("Selecciona una categoría de tu empresa.");
      }
      datosProducto.category_id = categoria || null;
    }

    let rutasActuales = null;
    let nuevasRutas = [];

    if (archivos.length) {
      if (estabaEditando) {
        const { data, error } = await supabaseClient.from("products")
          .select("image_urls").eq("id", productoId).eq("company_id", empresaId)
          .single();
        if (error) throw error;
        rutasActuales = data.image_urls;
      }

      const existentes = rutasActuales || [];
      if (existentes.length + archivos.length > MAX_PRODUCT_IMAGES) {
        throw new Error("El producto puede tener máximo 5 fotografías en total.");
      }

      mensajeProducto("Subiendo fotografías...");
      nuevasRutas = await subirFotografiasProducto(empresaId, productoId, archivos);
      datosProducto.image_urls = [...existentes, ...nuevasRutas];
    }

    let consulta;
    if (estabaEditando) {
      consulta = supabaseClient.from("products").update(datosProducto)
        .eq("id", productoId).eq("company_id", empresaId);
      if (archivos.length) {
        // Evitar que una edición simultánea reemplace las rutas de otra.
        consulta = filtrarFotosActuales(consulta, rutasActuales);
      }
    } else {
      consulta = supabaseClient.from("products").insert({
        ...datosProducto, id: productoId, company_id: empresaId
      });
    }

    const { data, error, status } = await consulta.select("id").maybeSingle();
    if (error || !data) {
      if (!error || (status >= 400 && status < 500 && status !== 408)) {
        await limpiarSubidaProducto(nuevasRutas);
      }
      if (error && (!status || status === 408 || status >= 500)) {
        throw new Error("No se pudo confirmar el guardado. Revisa la lista de productos antes de reintentar.");
      }
      throw error || new Error("No se aplicó el guardado. Es posible que el producto haya cambiado en otra sesión.");
    }

    if (empresaActualId !== empresaId) return;
    cancelarEdicionProducto();
    mensajeProducto(estabaEditando
      ? "Producto actualizado correctamente."
      : "Producto registrado correctamente.");
    await cargarProductos();
  } catch (error) {
    console.error("Error al guardar:", error);
    if (empresaActualId === empresaId) mensajeProducto("Error: " + error.message, true);
  } finally {
    boton.disabled = false;
    cancelEditButton.disabled = false;
    productImagesInput.disabled = false;
    productsList.inert = false;
  }
});

// Consultar productos de la empresa
async function cargarProductos() {
  if (!empresaActualId || !puedeAdministrarProductos) return;

  productsList.textContent = "Cargando productos...";

  const { data, error } = await supabaseClient
    .from("products")
    
.select("id, name, description, sku, price, stock, status, image_urls, category_id")

    .eq("company_id", empresaActualId)
    .order("created_at", { ascending: false });

  if (error) {
    productsList.textContent = "Error: " + error.message;
    return;
  }

  productsList.replaceChildren();

  if (!data || data.length === 0) {
    productsList.textContent = "Todavía no hay productos registrados.";
    return;
  }

  const formatoPrecio = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN"
  });

  data.forEach(function(producto) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "product-card";

// ======================================
// INF3X - GALERÍA DEL PRODUCTO
// ======================================

const galeria = document.createElement("div");
galeria.className = "product-gallery";

const imagenes = producto.image_urls || [];


imagenes.forEach(function(ruta) {
  const { data } = supabaseClient.storage
    .from("product-images")
    .getPublicUrl(ruta);

  // Contenedor individual de fotografía
  const contenedor = document.createElement("div");
  contenedor.className = "product-image-item";

  const imagen = document.createElement("img");
  imagen.src = data.publicUrl;
  imagen.alt = "Fotografía de " + producto.name;
  imagen.loading = "lazy";

  // Botón para eliminar fotografía
  const botonEliminar = document.createElement("button");
  botonEliminar.type = "button";
  botonEliminar.className = "delete-product-image";
  botonEliminar.textContent = "×";
  botonEliminar.title = "Eliminar fotografía";
  botonEliminar.setAttribute(
    "aria-label",
    "Eliminar fotografía de " + producto.name
  );

  botonEliminar.addEventListener("click", async function() {
    const confirmar = confirm(
      "¿Deseas eliminar esta fotografía definitivamente?"
    );

    if (!confirmar) return;

    botonEliminar.disabled = true;

    try {
      await eliminarFotografiaProducto(producto.id, ruta);

      mensajeProducto("Fotografía eliminada correctamente.");
      await cargarProductos();

    } catch (error) {
      console.error("Error al eliminar fotografía:", error);
      mensajeProducto(error.message, true);
      botonEliminar.disabled = false;
      await cargarProductos();
    }
  });

  contenedor.appendChild(imagen);
  contenedor.appendChild(botonEliminar);

  galeria.appendChild(contenedor);
});


if (imagenes.length > 0) {
  tarjeta.appendChild(galeria);
}

    const titulo = document.createElement("h4");
    titulo.textContent = producto.name;

    const descripcion = document.createElement("p");
    descripcion.textContent = producto.description || "Sin descripción";

    const precio = document.createElement("p");
    precio.className = "product-price";
    precio.textContent = formatoPrecio.format(producto.price);

    const existencias = document.createElement("p");
    existencias.textContent = "Existencias: " + producto.stock;

    const estado = document.createElement("p");
    estado.textContent =
      "Estado: " +
      (producto.status === "active" ? "Publicado" : "Borrador");

    tarjeta.append(
      titulo,
      descripcion,
      precio,
      existencias,
      estado
    );

    // Botón para editar producto
    const acciones = document.createElement("div");
    acciones.className = "product-actions";

    const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.textContent = "Editar producto";

    botonEditar.addEventListener("click", function() {
      editarProducto(producto);
    });

    acciones.appendChild(botonEditar);
    tarjeta.appendChild(acciones);

    productsList.appendChild(tarjeta);
  });
}

// ======================================
// INF3X - EDICIÓN DE PRODUCTOS
// ======================================

let productoEditandoId = null;

function editarProducto(producto) {
  if (!puedeAdministrarProductos || !empresaActualId) return;

  cancelarEdicionProducto();
  productoEditandoId = producto.id;
  cantidadImagenesExistentes = producto.image_urls?.length || 0;
  productCategory.value = categoriasProducto.has(producto.category_id) ? producto.category_id : "";
cancelEditButton.classList.remove("hidden");
  document.getElementById("productName").value =
    producto.name || "";

  document.getElementById("productDescription").value =
    producto.description || "";

  document.getElementById("productSku").value =
    producto.sku || "";

  document.getElementById("productPrice").value =
    producto.price;

  document.getElementById("productStock").value =
    producto.stock;

  document.getElementById("productStatus").value =
    producto.status;

  productForm.querySelector('button[type="submit"]')
    .textContent = "Actualizar producto";

  mensajeProducto("Editando producto: " + producto.name);

  productForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}
// ======================================
// INF3X - CANCELAR EDICIÓN
// ======================================

const cancelEditButton =
  document.getElementById("cancelEditButton");

function cancelarEdicionProducto() {
  productoEditandoId = null;
  cantidadImagenesExistentes = 0;

  productForm.reset();

imagenesSeleccionadas = [];
productImagesInput.value = "";
productImagesPreview.replaceChildren();

  productForm.querySelector('button[type="submit"]')
    .textContent = "Guardar producto";

  cancelEditButton.classList.add("hidden");

  mensajeProducto("");
}

cancelEditButton.addEventListener(
  "click",
  cancelarEdicionProducto
);

// ======================================
// INF3X - VISTA PREVIA DE FOTOGRAFÍAS
// ======================================

const productImagesInput =
  document.getElementById("productImages");

const productImagesPreview =
  document.getElementById("productImagesPreview");

const MAX_PRODUCT_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

let imagenesSeleccionadas = [];

let cantidadImagenesExistentes = 0;


productImagesInput.addEventListener("change", function() {
  const archivos = Array.from(productImagesInput.files);

  imagenesSeleccionadas = [];
  productImagesPreview.replaceChildren();

  const espaciosDisponibles =
    Math.max(
      0,
      MAX_PRODUCT_IMAGES - cantidadImagenesExistentes
    );

  // Validar cantidad total antes de guardar
  if (archivos.length > espaciosDisponibles) {
    mensajeProducto(
      "Límite de fotografías: tienes " +
      cantidadImagenesExistentes +
      " guardada(s) y solamente puedes agregar " +
      espaciosDisponibles +
      " más. Máximo 5 por producto.",
      true
    );

    productImagesInput.value = "";
    return;
  }

  // Validar formato y tamaño
  for (const archivo of archivos) {
    if (!ALLOWED_IMAGE_TYPES.includes(archivo.type)) {
      mensajeProducto(
        "Formato no permitido: " + archivo.name,
        true
      );
      productImagesInput.value = "";
      return;
    }

    if (archivo.size > MAX_IMAGE_SIZE) {
      mensajeProducto(
        "La fotografía supera los 5 MB: " + archivo.name,
        true
      );
      productImagesInput.value = "";
      return;
    }
  }

  imagenesSeleccionadas = archivos;

  archivos.forEach(function(archivo) {
    const imagen = document.createElement("img");
    const urlTemporal = URL.createObjectURL(archivo);

    imagen.src = urlTemporal;
    imagen.alt = archivo.name;

    imagen.addEventListener("load", function() {
      URL.revokeObjectURL(urlTemporal);
    }, { once: true });

    imagen.addEventListener("error", function() {
      URL.revokeObjectURL(urlTemporal);
    }, { once: true });

    productImagesPreview.appendChild(imagen);
  });

  if (archivos.length > 0) {
    mensajeProducto(
      archivos.length +
      " fotografía(s) seleccionada(s). " +
      "Total al guardar: " +
      (cantidadImagenesExistentes + archivos.length) +
      " de 5."
    );
  } else {
    mensajeProducto("");
  }
});


// ======================================
// INF3X - SUBIR FOTOGRAFÍAS A SUPABASE
// ======================================

async function limpiarSubidaProducto(rutas) {
  if (!rutas.length) return;
  try {
    const { error } = await supabaseClient.storage.from("product-images").remove(rutas);
    if (error) throw error;
  } catch (error) {
    console.error("No se pudieron limpiar las fotografías de este intento:", error);
  }
}

async function subirFotografiasProducto(empresaId, productoId, archivos) {
  const rutasSubidas = [];

  try {
    for (const archivo of archivos) {
      if (
        !ALLOWED_IMAGE_TYPES.includes(archivo.type) ||
        archivo.size > MAX_IMAGE_SIZE
      ) {
        throw new Error("Fotografía no válida: " + archivo.name);
      }

      const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
      }[archivo.type];

      const nombreArchivo =
        crypto.randomUUID() + "." + extension;

      const ruta =
        empresaId + "/" +
        productoId + "/" +
        nombreArchivo;

      const { error } = await supabaseClient.storage
        .from("product-images")
        .upload(ruta, archivo, {
          contentType: archivo.type,
          upsert: false
        });

      if (error) throw error;

      rutasSubidas.push(ruta);
    }

    return rutasSubidas;

  } catch (error) {
    await limpiarSubidaProducto(rutasSubidas);
    throw error;
  }
}

/* ======================================
   INF3X - ELIMINAR FOTOGRAFÍA
====================================== */


function filtrarFotosActuales(consulta, rutas) {
  if (rutas === null) return consulta.is("image_urls", null);
  const literalArray = "{" + rutas.map(ruta => JSON.stringify(ruta)).join(",") + "}";
  return consulta.eq("image_urls", literalArray);
}

async function eliminarFotografiaProducto(productoId, ruta) {
  const empresaId = empresaActualId;
  if (!empresaId || !puedeAdministrarProductos) {
    throw new Error("No tienes permisos para eliminar fotografías.");
  }

  const { data: producto, error: consultaError } = await supabaseClient
    .from("products").select("image_urls")
    .eq("id", productoId).eq("company_id", empresaId).single();
  if (consultaError) throw consultaError;

  const imagenes = producto.image_urls || [];
  if (!imagenes.includes(ruta) || !ruta.startsWith(empresaId + "/" + productoId + "/")) {
    throw new Error("La fotografía no pertenece al producto.");
  }

  const consulta = supabaseClient.from("products")
    .update({ image_urls: imagenes.filter(imagen => imagen !== ruta) })
    .eq("id", productoId).eq("company_id", empresaId);
  const { data, error } = await filtrarFotosActuales(consulta, imagenes)
    .select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("El producto cambió. Recarga y vuelve a intentarlo.");

  if (productoEditandoId === productoId && empresaActualId === empresaId) {
    cantidadImagenesExistentes = imagenes.length - 1;
  }

  const { data: eliminados, error: storageError } = await supabaseClient.storage
    .from("product-images").remove([ruta]);
  if (storageError || !eliminados?.some(archivo => archivo.name === ruta)) {
    throw new Error("La foto se retiró del catálogo, pero Storage no confirmó el borrado del archivo.");
  }
}
