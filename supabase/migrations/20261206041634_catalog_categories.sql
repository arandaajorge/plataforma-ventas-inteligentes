begin;

alter table public.categories
  add constraint categories_company_id_id_key unique (company_id, id);

-- Validate existing rows before replacing the previous foreign key.
alter table public.products
  drop constraint products_category_id_fkey,
  add constraint products_category_id_fkey
    foreign key (company_id, category_id)
    references public.categories (company_id, id)
    on delete set null (category_id);

create index products_company_category_idx
  on public.products (company_id, category_id)
  where category_id is not null;

create policy categories_read_active_products
  on public.categories for select to anon, authenticated
  using (exists (
    select 1
    from public.products p
    where p.company_id = categories.company_id
      and p.category_id = categories.id
      and p.status = 'active'
  ));

commit;
