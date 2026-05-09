-- Seed data for local testing
insert into products (id, name, category, description, price, image_url, product_code, sizes, is_active)
values (
  gen_random_uuid(),
  'Sample Shirt',
  'gents',
  'A sample product for testing',
  29.99,
  'https://via.placeholder.com/400',
  'SAMPLE-001',
  '[{"size":"M","colors":["red","blue"]},{"size":"L","colors":["black"]}]',
  true
);

-- Find the product id to create a pre_order
do $$
declare pid uuid;
begin
  select id into pid from products where product_code = 'SAMPLE-001' limit 1;
  if pid is not null then
    insert into pre_orders (id, product_id, product_name, product_code, selected_size, selected_color, customer_name, customer_phone, customer_email)
    values (gen_random_uuid(), pid, 'Sample Shirt', 'SAMPLE-001', 'M', 'red', 'Test Customer', '+1234567890', 'test@example.com');
  end if;
end$$;
