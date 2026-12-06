const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

const source = readFileSync(join(__dirname, "../app.js"), "utf8");
const png = { name: "foto.png", type: "image/png", size: 100 };

function fixture({ failUpload = false, conflict = false, status = 200 } = {}) {
  const events = [];
  const nodes = new Map();
  function element(id) {
    if (!nodes.has(id)) {
      nodes.set(id, {
        style: {},
        value: "",
        files: [],
        handlers: {},
        classList: { add() {}, remove() {} },
        addEventListener(name, handler) { this.handlers[name] = handler; },
        querySelector() { return element("submitButton"); },
        replaceChildren() {},
        reset() {},
        scrollIntoView() {}
      });
    }
    return nodes.get(id);
  }

  const client = {
    auth: { onAuthStateChange() {} },
    from() {
      const query = {
        select() { return query; },
        eq(column, value) { events.push(["filter", column, value]); return query; },
        single: async () => ({ data: { image_urls: ["empresa/producto/vieja.png"] } }),
        order: async () => ({ data: [] }),
        insert(data) { events.push(["insert", data]); return query; },
        update(data) { events.push(["update", data]); return query; },
        async maybeSingle() {
          if (status >= 400) return { error: { message: "Timeout" }, status };
          return { data: conflict ? null : { id: "producto" }, status };
        }
      };
      return query;
    },
    storage: {
      from() {
        return {
          async upload(path) {
            events.push(["upload", path]);
            return { error: failUpload ? { message: "Storage rechazó la foto" } : null };
          },
          async remove(paths) { events.push(["remove", ...paths]); return {}; }
        };
      }
    }
  };

  const context = {
    document: { getElementById: element },
    supabaseClient: client,
    crypto: { randomUUID: () => "id-nuevo" },
    console: { error() {} },
    png
  };
  runInNewContext(source + `
    empresaActualId = "empresa";
    puedeAdministrarProductos = true;
    imagenesSeleccionadas = [png];
    cargarProductos = async () => {};
  `, context);
  for (const [id, value] of Object.entries({
    productName: "Demo", productPrice: "100", productStock: "2", productStatus: "active"
  })) element(id).value = value;
  return {
    events, element,
    evaluate: script => runInNewContext(script, context),
    save: () => element("productForm").handlers.submit({ preventDefault() {} })
  };
}

test("creates a product with its image in a single database write", async () => {
  const app = fixture();
  await app.save();
  assert.deepEqual(app.events.map(event => event[0]), ["upload", "insert"]);
  const row = app.events[1][1];
  assert.equal(row.id, "id-nuevo");
  assert.equal(row.image_urls[0], app.events[0][1]);
});

test("a failed upload leaves the form ready to retry and creates no product", async () => {
  const app = fixture({ failUpload: true });
  await app.save();
  assert.deepEqual(app.events.map(event => event[0]), ["upload"]);
  assert.equal(app.evaluate("imagenesSeleccionadas.length"), 1);
  assert.equal(app.element("submitButton").disabled, false);
});

test("a concurrent edit cleans up only the upload from this attempt", async () => {
  const app = fixture({ conflict: true });
  app.evaluate('productoEditandoId = "producto"');
  await app.save();
  const uploaded = app.events.find(event => event[0] === "upload")[1];
  const update = app.events.find(event => event[0] === "update")[1];
  assert.equal(update.image_urls.join(","), "empresa/producto/vieja.png," + uploaded);
  assert.ok(app.events.some(event => event[1] === "image_urls" &&
    event[2] === '{"empresa/producto/vieja.png"}'));
  assert.deepEqual(app.events.at(-1), ["remove", uploaded]);
});

test("an uncertain write preserves the uploaded object for reconciliation", async () => {
  const app = fixture({ status: 504 });
  await app.save();
  assert.deepEqual(app.events.map(event => event[0]), ["upload", "insert"]);
  assert.match(app.element("productMessage").textContent, /No se pudo confirmar/);
});

test("saves a category from the current company with the product", async () => {
  const app = fixture();
  app.evaluate('categoriasProducto.set("bebidas", "Bebidas")');
  app.element("productCategory").value = "bebidas";
  await app.save();
  assert.equal(app.events.find(event => event[0] === "insert")[1].category_id, "bebidas");
});

test("rejects a category absent from the company list before uploading", async () => {
  const app = fixture();
  app.element("productCategory").value = "externa";
  await app.save();
  assert.deepEqual(app.events, []);
  assert.match(app.element("productMessage").textContent, /categoría de tu empresa/);
});
