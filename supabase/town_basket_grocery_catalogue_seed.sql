-- Town Basket initial master grocery catalogue seed
-- Idempotent: safe to run again; existing category/product records are updated, not duplicated.
-- Product pack sizes are guidance in description; each vendor sets their own price, stock and available pack.

insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('आटा, चावल और अनाज','atta-chawal-anaaj',1,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('दालें','daalein',2,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('तेल और घी','tel-ghee',3,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('मसाले','masale',4,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('चीनी, नमक और रोजमर्रा की चीजें','daily-essentials',5,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('चाय, कॉफी और ड्रिंक्स','tea-coffee-drinks',6,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('बिस्कुट, नमकीन और स्नैक्स','snacks-biscuits',7,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('नाश्ता और इंस्टेंट फूड','breakfast-instant',8,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('दूध और डेयरी','dairy',9,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('सफाई और घरेलू सामान','cleaning-home',10,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('पर्सनल केयर','personal-care',11,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_categories(name,slug,sort_order,is_active,updated_at) values ('ताजा सब्जियां और फल','fresh-produce',12,true,now()) on conflict(slug) do update set name=excluded.name,is_active=true,updated_at=now();

insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'गेहूं का आटा','उपलब्ध पैक/वजन: 500 g, 1 kg, 5 kg, 10 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मल्टीग्रेन आटा','उपलब्ध पैक/वजन: 1 kg, 5 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मैदा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सूजी / रवा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'बेसन','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'दलिया','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'बासमती चावल','उपलब्ध पैक/वजन: 1 kg, 5 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सामान्य चावल','उपलब्ध पैक/वजन: 1 kg, 5 kg, 10 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पोहा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मुरमुरा','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मक्का का आटा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'बाजरे का आटा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ज्वार का आटा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'साबूदाना','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सत्तू','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='atta-chawal-anaaj'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'अरहर दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मूंग धुली दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मूंग साबुत','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मसूर दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चना दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'उड़द धुली दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'उड़द साबुत','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'काला चना','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'काबुली चना','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'राजमा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सफेद मटर','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लोबिया','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सूखी हरी मटर','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मिक्स दाल','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1515543904379-3d757lnf3?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='daalein'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सरसों का तेल','उपलब्ध पैक/वजन: 500 ml, 1 L, 5 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सोयाबीन तेल','उपलब्ध पैक/वजन: 500 ml, 1 L, 5 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'रिफाइंड सनफ्लावर तेल','उपलब्ध पैक/वजन: 500 ml, 1 L, 5 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मूंगफली तेल','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ऑलिव ऑयल','उपलब्ध पैक/वजन: 250 ml, 500 ml','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'देसी घी','उपलब्ध पैक/वजन: 200 ml, 500 ml, 1 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'वनस्पति घी','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नारियल तेल','उपलब्ध पैक/वजन: 100 ml, 200 ml, 500 ml','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'तिल का तेल','उपलब्ध पैक/वजन: 200 ml, 500 ml','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मक्खन','उपलब्ध पैक/वजन: 100 g, 500 g','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'प्रीमियम कुकिंग ऑयल','उपलब्ध पैक/वजन: 1 L, 5 L','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डालडा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='tel-ghee'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हल्दी पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g, 500 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लाल मिर्च पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g, 500 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'धनिया पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g, 500 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'जीरा साबुत','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'जीरा पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'गरम मसाला','उपलब्ध पैक/वजन: 50 g, 100 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'राई / सरसों दाना','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'अजवाइन','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हींग','उपलब्ध पैक/वजन: 10 g, 25 g, 50 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'काली मिर्च','उपलब्ध पैक/वजन: 50 g, 100 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लौंग','उपलब्ध पैक/वजन: 25 g, 50 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'इलायची','उपलब्ध पैक/वजन: 25 g, 50 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'दालचीनी','उपलब्ध पैक/वजन: 25 g, 50 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'अमचूर पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चाट मसाला','उपलब्ध पैक/वजन: 50 g, 100 g','https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='masale'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चीनी','उपलब्ध पैक/वजन: 500 g, 1 kg, 5 kg','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'गुड़','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मिश्री','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सफेद नमक','उपलब्ध पैक/वजन: 1 kg','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सेंधा नमक','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'काला नमक','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'शहद','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'जैम','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'अचार','उपलब्ध पैक/वजन: 200 g, 500 g, 1 kg','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पापड़','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'विनेगर','उपलब्ध पैक/वजन: 500 ml','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सोया सॉस','उपलब्ध पैक/वजन: 200 ml, 500 ml','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टोमैटो सॉस','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नारियल बुरादा','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='daily-essentials'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चाय पत्ती','उपलब्ध पैक/वजन: 100 g, 250 g, 500 g, 1 kg','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ग्रीन टी','उपलब्ध पैक/वजन: 25 bags, 50 bags','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'इंस्टेंट कॉफी','उपलब्ध पैक/वजन: 50 g, 100 g, 200 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कॉफी पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हॉर्लिक्स','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'बोर्नविटा','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चॉकलेट ड्रिंक मिक्स','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ग्लूकोज पाउडर','उपलब्ध पैक/वजन: 100 g, 250 g','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नींबू शरबत','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'रूह अफजा / शरबत','उपलब्ध पैक/वजन: 500 ml, 750 ml','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पैक्ड पानी','उपलब्ध पैक/वजन: 500 ml, 1 L, 2 L','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सॉफ्ट ड्रिंक','उपलब्ध पैक/वजन: 250 ml, 750 ml, 2 L','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'एनर्जी ड्रिंक','उपलब्ध पैक/वजन: 250 ml','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फ्रूट जूस','उपलब्ध पैक/वजन: 150 ml, 1 L','https://images.unsplash.com/photo-1544787219-7f47td?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='tea-coffee-drinks'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ग्लूकोज बिस्कुट','उपलब्ध पैक/वजन:  छोटे, 100 g, 250 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मारी बिस्कुट','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'क्रीम बिस्कुट','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डाइजेस्टिव बिस्कुट','उपलब्ध पैक/वजन: 100 g, 250 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नमकीन मिक्सचर','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'भुजिया','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'आलू भुजिया','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मूंग दाल नमकीन','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चिप्स','उपलब्ध पैक/वजन: छोटा पैक, बड़ा पैक','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कुरकुरे / पफ्ड स्नैक','उपलब्ध पैक/वजन: छोटा पैक, बड़ा पैक','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पॉपकॉर्न','उपलब्ध पैक/वजन: 50 g, 100 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'भुनी मूंगफली','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चने जोर गरम','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टोस्ट / रस्क','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'केक रस्क','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नमकीन सेव','उपलब्ध पैक/वजन: 200 g, 400 g','https://images.unsplash.com/photo-1621939514649-280e2aa2c?auto=format&fit=crop&w=700',true,now() from public.townmarket_catalogue_categories where slug='snacks-biscuits'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ओट्स','उपलब्ध पैक/वजन: 200 g, 500 g, 1 kg','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कॉर्न फ्लेक्स','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मूसली','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'इंस्टेंट नूडल्स','उपलब्ध पैक/वजन: एक पैक, मल्टीपैक','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पास्ता','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'मैकरोनी','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'वर्मीसेली / सेवई','उपलब्ध पैक/वजन: 150 g, 400 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'इडली मिक्स','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डोसा मिक्स','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सूप पैकेट','उपलब्ध पैक/वजन: एक पैक, मल्टीपैक','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ब्रेड','उपलब्ध पैक/वजन: छोटी, बड़ी','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पीनट बटर','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='breakfast-instant'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फुल क्रीम दूध','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टोन्ड दूध','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डबल टोन्ड दूध','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'दही','उपलब्ध पैक/वजन: 200 g, 400 g, 1 kg','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'छाछ','उपलब्ध पैक/वजन: 200 ml, 500 ml','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लस्सी','उपलब्ध पैक/वजन: 200 ml, 500 ml','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पनीर','उपलब्ध पैक/वजन: 200 g, 500 g','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चीज स्लाइस','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'चीज क्यूब','उपलब्ध पैक/वजन: 200 g','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'क्रीम','उपलब्ध पैक/वजन: 100 ml, 250 ml','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फ्लेवर मिल्क','उपलब्ध पैक/वजन: 180 ml, 200 ml','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'खोया / मावा','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='dairy'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कपड़े धोने का डिटर्जेंट पाउडर','उपलब्ध पैक/वजन: 500 g, 1 kg, 2 kg','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डिटर्जेंट बार','उपलब्ध पैक/वजन: एक पीस, मल्टीपैक','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लिक्विड डिटर्जेंट','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डिशवॉश बार','उपलब्ध पैक/वजन: एक पीस, मल्टीपैक','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'डिशवॉश लिक्विड','उपलब्ध पैक/वजन: 250 ml, 500 ml','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फिनाइल','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फ्लोर क्लीनर','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टॉयलेट क्लीनर','उपलब्ध पैक/वजन: 500 ml, 1 L','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'ग्लास क्लीनर','उपलब्ध पैक/वजन: 500 ml','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'स्क्रबर','उपलब्ध पैक/वजन: एक पीस, मल्टीपैक','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'झाड़ू','उपलब्ध पैक/वजन: एक पीस','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पोछा','उपलब्ध पैक/वजन: एक पीस','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कचरा बैग','उपलब्ध पैक/वजन: छोटा, मध्यम, बड़ा','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टिश्यू पेपर','उपलब्ध पैक/वजन: एक बॉक्स, मल्टीपैक','https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='cleaning-home'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नहाने का साबुन','उपलब्ध पैक/वजन: एक पीस, मल्टीपैक','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हैंडवॉश','उपलब्ध पैक/वजन: 200 ml, 500 ml','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'शैम्पू','उपलब्ध पैक/वजन:  छोटे, 180 ml, 340 ml','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'कंडीशनर','उपलब्ध पैक/वजन:  छोटे, 180 ml','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टूथपेस्ट','उपलब्ध पैक/वजन:  छोटे, 150 g, 200 g','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टूथब्रश','उपलब्ध पैक/वजन: एक पीस, मल्टीपैक','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हेयर ऑयल','उपलब्ध पैक/वजन: 100 ml, 200 ml','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टैल्कम पाउडर','उपलब्ध पैक/वजन: 100 g, 200 g','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'फेस वॉश','उपलब्ध पैक/वजन: 50 g, 100 g','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'क्रीम / मॉइस्चराइजर','उपलब्ध पैक/वजन: 50 ml, 100 ml','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'शेविंग क्रीम','उपलब्ध पैक/वजन:  छोटे, 100 g','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सैनिटरी पैड','उपलब्ध पैक/वजन: छोटा, नियमित, बड़ा','https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='personal-care'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'आलू','उपलब्ध पैक/वजन: 500 g, 1 kg, 5 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'प्याज','उपलब्ध पैक/वजन: 500 g, 1 kg, 5 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'टमाटर','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'हरी मिर्च','उपलब्ध पैक/वजन: 100 g, 250 g','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'अदरक','उपलब्ध पैक/वजन: 100 g, 250 g','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'लहसुन','उपलब्ध पैक/वजन: 100 g, 250 g','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'नींबू','उपलब्ध पैक/वजन: 250 g, 500 g','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'धनिया पत्ती','उपलब्ध पैक/वजन: एक गुच्छा','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'पालक','उपलब्ध पैक/वजन: एक गुच्छा','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'भिंडी','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'बैंगन','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'गोभी','उपलब्ध पैक/वजन: एक पीस','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'खीरा','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'गाजर','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();
insert into public.townmarket_catalogue_products(category_id,name,description,image_url,is_active,updated_at)
select id,'सेब','उपलब्ध पैक/वजन: 500 g, 1 kg','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',true,now() from public.townmarket_catalogue_categories where slug='fresh-produce'
on conflict(category_id,name) do update set description=excluded.description,image_url=excluded.image_url,is_active=true,updated_at=now();

-- Expected active product count: 165
