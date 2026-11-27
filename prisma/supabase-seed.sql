-- RentLink Kenya — grants + demo seed for Supabase (generated 2026-11-27T21:38:15.038Z)

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;


-- Users (7)
INSERT INTO "User" VALUES ('cmwyro9ti0008qxlosmgwfble','admin@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','RentLink Admin','+254700000000','ADMIN','ACTIVE',NULL,'2026-11-27T09:16:16.950Z','2026-11-27T09:16:16.950Z');
INSERT INTO "User" VALUES ('cmwyro9tv0009qxlo82eokb64','tenant@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','Brian Kimani','+254712345678','TENANT','ACTIVE',NULL,'2026-11-27T09:16:16.963Z','2026-11-27T09:16:16.963Z');
INSERT INTO "User" VALUES ('cmwyro9u8000bqxlooyj71f3i','wanjiru@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','Wanjiru Njeri','+254723456789','TENANT','ACTIVE',NULL,'2026-11-27T09:16:16.977Z','2026-11-27T09:16:16.977Z');
INSERT INTO "User" VALUES ('cmwyro9ui000dqxlock8okhiu','landlord@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','James Mwangi','+254711223344','LANDLORD','ACTIVE',NULL,'2026-11-27T09:16:16.987Z','2026-11-27T09:16:16.987Z');
INSERT INTO "User" VALUES ('cmwyro9uv000fqxlopoxekibh','grace@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','Grace Wanjiku','+254722334455','LANDLORD','ACTIVE',NULL,'2026-11-27T09:16:16.999Z','2026-11-27T09:16:16.999Z');
INSERT INTO "User" VALUES ('cmwyro9v2000hqxlomyrfys5o','peter@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','Peter Otieno','+254733445566','LANDLORD','ACTIVE',NULL,'2026-11-27T09:16:17.006Z','2026-11-27T09:16:17.006Z');
INSERT INTO "User" VALUES ('cmwyro9vb000jqxlo7q0fxipd','amina@rentlink.co.ke','$2b$10$Foh./0lxcVxS75IdanIIiuPuRo67il16cAclJ1VOUXS8FW3PIYlte','Amina Hassan','+254744556677','LANDLORD','ACTIVE',NULL,'2026-11-27T09:16:17.015Z','2026-11-27T09:16:17.015Z');

-- Tenant profiles (2)
INSERT INTO "Profile" VALUES ('cmwyro9tv000aqxloh4c4kmds','cmwyro9tv0009qxlo82eokb64','Software developer relocating to Nairobi. Looking for a quiet two-bedroom within 30 minutes of town.','["Ruiru","Kahawa Sukari","Kasarani"]','15000','30000',NULL,'2026-11-27T09:16:16.963Z','2026-11-27T09:16:16.963Z');
INSERT INTO "Profile" VALUES ('cmwyro9u8000cqxlo41nccvhw','cmwyro9u8000bqxlooyj71f3i',NULL,NULL,NULL,NULL,NULL,'2026-11-27T09:16:16.977Z','2026-11-27T09:16:16.977Z');

-- Landlord profiles (4)
INSERT INTO "LandlordProfile" VALUES ('cmwyro9ui000eqxlo9ukhlo4t','cmwyro9ui000dqxlock8okhiu','Mwangi Homes','Landlord with residential units in Ruiru and Juja. I manage my own properties and usually respond within two hours.','+254711223344',true,'2026-01-15T00:00:00.000Z',NULL,'8','Usually responds within 2 hours','2026-11-27T09:16:16.987Z','2026-11-27T09:16:16.987Z');
INSERT INTO "LandlordProfile" VALUES ('cmwyro9uv000gqxlo0fa7tyjw','cmwyro9uv000fqxlopoxekibh','Wanjiku Property Care','Property manager for family-owned rentals in Kiambu, Nairobi and Kitengela. Viewings available on weekends too.','+254722334455',true,'2026-01-15T00:00:00.000Z',NULL,'5','Usually responds within 2 hours','2026-11-27T09:16:16.999Z','2026-11-27T09:16:16.999Z');
INSERT INTO "LandlordProfile" VALUES ('cmwyro9v2000iqxlo01w6c451','cmwyro9v2000hqxlomyrfys5o',NULL,'Small landlord in Kasarani and Thika.','+254733445566',true,'2026-11-27T12:46:21.043Z',NULL,'2','Usually responds within 2 hours','2026-11-27T09:16:17.006Z','2026-11-27T12:46:21.050Z');
INSERT INTO "LandlordProfile" VALUES ('cmwyro9vb000kqxlo12uu00zi','cmwyro9vb000jqxlo7q0fxipd','Hassan Homes','Managing well-maintained family homes in Syokimau, Kitengela and Kahawa Sukari.','+254744556677',true,'2026-01-15T00:00:00.000Z',NULL,'11','Usually responds within 2 hours','2026-11-27T09:16:17.015Z','2026-11-27T09:16:17.015Z');

-- Categories (8)
INSERT INTO "Category" VALUES ('cmwyro9r90000qxlojuw0k98a','BEDSITTER','Bedsitter','Single room with a kitchenette and private bathroom.',true,'0','2026-11-27T09:16:16.867Z','2026-11-27T09:16:16.867Z');
INSERT INTO "Category" VALUES ('cmwyro9rw0001qxlo187v8d19','STUDIO','Studio','Open-plan unit combining living and sleeping space.',true,'1','2026-11-27T09:16:16.893Z','2026-11-27T09:16:16.893Z');
INSERT INTO "Category" VALUES ('cmwyro9s30002qxloomridwlg','ONE_BEDROOM','1 Bedroom','One bedroom, separate lounge and kitchen.',true,'2','2026-11-27T09:16:16.900Z','2026-11-27T09:16:16.900Z');
INSERT INTO "Category" VALUES ('cmwyro9sa0003qxlo7mqvwf8d','TWO_BEDROOM','2 Bedrooms','Two bedrooms — ideal for small families or sharers.',true,'3','2026-11-27T09:16:16.907Z','2026-11-27T09:16:16.907Z');
INSERT INTO "Category" VALUES ('cmwyro9sh0004qxlohm09l6n1','THREE_BEDROOM','3 Bedrooms','Three bedrooms with generous living space.',true,'4','2026-11-27T09:16:16.913Z','2026-11-27T09:16:16.913Z');
INSERT INTO "Category" VALUES ('cmwyro9sn0005qxloy6y03xtv','FOUR_BEDROOM','4 Bedrooms','Large family homes and maisonettes.',true,'5','2026-11-27T09:16:16.920Z','2026-11-27T09:16:16.920Z');
INSERT INTO "Category" VALUES ('cmwyro9sx0006qxlo9rmnyfwh','FAMILY_HOUSE','Family House','Standalone family home with a compound.',true,'6','2026-11-27T09:16:16.929Z','2026-11-27T09:16:16.929Z');
INSERT INTO "Category" VALUES ('cmwyro9t60007qxloi65w51et','COMMERCIAL','Commercial Space','Shops, offices and mixed-use premises.',true,'7','2026-11-27T09:16:16.938Z','2026-11-27T09:16:16.938Z');

-- Properties (15)
INSERT INTO "Property" VALUES ('cmwyro9vl000mqxloidajkqp4','cmwyro9ui000dqxlock8okhiu','Modern 2-bedroom apartment in Kamakis, Ruiru','modern-2-bedroom-apartment-kamakis-ruiru','A bright, newly finished two-bedroom apartment in a quiet gated block off the Eastern Bypass. Both bedrooms are en-suite with built-in wardrobes, and the open-plan lounge opens onto a balcony with views over the neighbourhood.

The compound has a borehole, backup water tank and 24-hour security. It is a seven-minute drive to Kamakis shopping centre and about fifteen minutes to Thika Road. Ideal for a young family or two working professionals sharing.','22000','1','TWO_BEDROOM','2','2','Ruiru','Kamakis','Off Eastern Bypass, near Kamakis Shopping Centre','-1.143243301713958','36.96785669828604',true,'Available','Available','Available','24-hour guard, electric fence and CCTV at the gate','James Mwangi','+254711223344','AVAILABLE','APPROVED',NULL,true,'2027-01-31T00:00:00.000Z','2026-12-01T00:00:00.000Z','251','2026-11-27T09:16:17.025Z','2026-11-27T19:35:01.103Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9w00010qxlouoykgscc','cmwyro9ui000dqxlock8okhiu','Spacious bedsitter near JKUAT, Juja','spacious-bedsitter-near-jkuat-juja','A well-kept bedsitter a ten-minute walk from JKUAT main gate. The unit has a private entrance, tiled floors, a fitted kitchenette and its own bathroom with a hot shower.

Water is available throughout the week from a borehole, and the compound is fenced with a manned gate. Suitable for a student or a young professional working in Juja.','8500','1','BEDSITTER','1','1','Juja','Juja Gate',NULL,'-1.101199593312755','37.01500040668725',false,'Available','Available','Street parking','Fenced compound with a manned gate','James Mwangi','+254711223344','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'188','2026-11-27T09:16:17.040Z','2026-11-27T09:16:17.040Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9w9001aqxlon8zr0ta3','cmwyro9uv000fqxlopoxekibh','3-bedroom maisonette with a private garden','3-bedroom-maisonette-with-garden-kiambu','A solid family maisonette on a quiet cul-de-sac in Kiambu town. Three bedrooms upstairs — the master is en-suite — plus a family bathroom, a separate dining area and a large sitting room that opens to a mature garden.

The house has a servants'' quarter, a double garage and a 10,000-litre water tank. It sits within walking distance of Kiambu Primary and a short drive to Kiambu Road for the commute into Nairobi.','55000','2','THREE_BEDROOM','3','3','Kiambu','Kiambu Town','Off Kiambu Road, near Kiambu Primary School','-1.168729920296129','36.83827007970387',true,'Available','Available','Available','Electric fence, alarm and a resident guard','Grace Wanjiku','+254722334455','AVAILABLE','APPROVED',NULL,true,'2027-01-31T00:00:00.000Z',NULL,'19','2026-11-27T09:16:17.049Z','2026-11-27T09:16:17.049Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9wl001oqxlo0f6mifso','cmwyro9v2000hqxlomyrfys5o','Affordable 1-bedroom in Mwiki, Kasarani','affordable-1-bedroom-mwiki-kasarani','A clean one-bedroom unit in a five-storey block in Mwiki. The lounge is separate from the kitchen, and the bedroom has a wardrobe and space for a queen bed. Water is rationed on Mondays only; a storage tank covers the rest of the week.

Matatu stage is a three-minute walk, and Mwiki Market is nearby. The building has a caretaker and a borehole.','13000','1','ONE_BEDROOM','1','1','Kasarani','Mwiki',NULL,'-1.230244427054701','36.89095557294529',false,'Scheduled','Available','Street parking','Caretaker on site, gated compound','Peter Otieno','+254733445566','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'86','2026-11-27T09:16:17.061Z','2026-11-27T09:16:17.061Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9wv001wqxlovzaatfrw','cmwyro9uv000fqxlopoxekibh','Executive studio apartment in Roysambu','executive-studio-roysambu','A furnished studio in a modern block along Lumumba Drive. The unit comes with a bed, wardrobe, sofa, fridge and cooking appliances — move in with a suitcase.

The building has a lift, backup generator, CCTV and controlled access. TRM and Garden City are within a short drive, making this a convenient base for someone working in Nairobi.','18000','1','STUDIO','1','1','Roysambu','Lumumba Drive',NULL,'-1.215701236747694','36.88999876325231',true,'Available','Available','Available','Controlled access, CCTV and a guard','Grace Wanjiku','+254722334455','RENTED','APPROVED',NULL,false,NULL,NULL,'37','2026-11-27T09:16:17.071Z','2026-11-27T09:16:17.071Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9x40027qxlovcihnkgf','cmwyro9vb000jqxlo7q0fxipd','4-bedroom family home in Kahawa Sukari','4-bedroom-family-home-kahawa-sukari','A spacious four-bedroom home on a quiet street in Kahawa Sukari, set on an eighth of an acre. All bedrooms are en-suite, with a family room, a large kitchen with a pantry, and a detached DSQ.

The compound is walled with an electric fence and has a garden plus parking for three cars. Kahawa Sukari Shopping Centre and the school are within walking distance. Perfect for a family relocating to the area.','85000','2','FOUR_BEDROOM','4','4','Kahawa Sukari','Kahawa Sukari',NULL,'-1.179822820882979','36.93317717911702',false,'Available','Available','Available','Electric fence, CCTV and a day-and-night guard','Amina Hassan','+254744556677','AVAILABLE','APPROVED',NULL,true,'2027-01-31T00:00:00.000Z',NULL,'52','2026-11-27T09:16:17.080Z','2026-11-27T12:38:20.104Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9xd002lqxlollbz51f4','cmwyro9v2000hqxlomyrfys5o','Bedsitter in Thika town, Section 9','bedsitter-thika-town-section-9','A budget-friendly bedsitter close to Thika town centre and the matatu terminus. The room has a private bathroom and a small kitchen area. Water is available daily from the county supply and a backup tank.

This is a practical option for a single occupant who wants to be close to work or college in Thika.','7000','1','BEDSITTER','1','1','Thika','Section 9',NULL,'-1.040503882472352','37.06209611752764',false,'Available','Available','Not available','Locked gate, caretaker on site','Peter Otieno','+254733445566','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'216','2026-11-27T09:16:17.089Z','2026-11-27T09:16:17.089Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9xz002sqxlodw5qhule','cmwyro9vb000jqxlo7q0fxipd','2-bedroom apartment near Gateway Mall, Syokimau','2-bedroom-apartment-syokimau-gateway','A modern two-bedroom apartment in a gated community a short drive from Gateway Mall and the Expressway. The unit features an open kitchen, a spacious lounge and a balcony.

The estate has a swimming pool, gym, borehole, generator backup and 24-hour security — ideal for a young family or professionals commuting to Nairobi.','25000','1','TWO_BEDROOM','2','2','Syokimau','Syokimau','Off Mombasa Road, near Gateway Mall','-1.369018322895977','36.93878167710402',true,'Available','Available','Available','24-hour security, CCTV and controlled access','Amina Hassan','+254744556677','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'36','2026-11-27T09:16:17.110Z','2026-11-27T09:16:17.110Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9yd0035qxlo9pv12xcy','cmwyro9uv000fqxlopoxekibh','3-bedroom house in Kitengela, Milimani','3-bedroom-house-kitengela-milimani','A three-bedroom house with a secure compound in Milimani, Kitengela. The house has a sitting room, dining area, kitchen with cabinets and two bathrooms.

There is parking for two cars, a water tank and a borehole. Easy access to Namanga Road and the Kitengela town centre.','30000','2','THREE_BEDROOM','3','2','Kitengela','Milimani',NULL,'-1.485624886262947','36.94727511373705',false,'Available','Available','Available','Walled compound with a guard','Grace Wanjiku','+254722334455','VIEWING_SCHEDULED','APPROVED',NULL,false,NULL,NULL,'191','2026-11-27T09:16:17.125Z','2026-11-27T09:16:17.125Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9yl003fqxlojxut51e1','cmwyro9v2000hqxlomyrfys5o','Commercial shop on Moi Avenue, Nairobi CBD','commercial-shop-nairobi-cbd','A ground-floor retail space on Moi Avenue with excellent foot traffic. Approximately 30 square metres, with a glass frontage, a small store at the back and a washroom.

Suitable for a phone shop, clothing boutique or agency office. Rent is exclusive of service charge. Viewing by appointment only.','45000','3','COMMERCIAL','0','1','Nairobi','CBD','Moi Avenue, near Hilton Hotel','-1.290730607014414','36.82326939298559',true,'Available','Available','Not available','Building security and CCTV','Peter Otieno','+254733445566','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'193','2026-11-27T09:16:17.134Z','2026-11-27T09:16:17.134Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9yv003mqxlo0zru49i0','cmwyro9uv000fqxlopoxekibh','Furnished 2-bedroom apartment in Kilimani','2-bedroom-apartment-kilimani-nairobi','A fully furnished two-bedroom apartment in a serviced block in Kilimani. Both bedrooms are en-suite, the kitchen is fully fitted, and the lounge opens onto a wide balcony.

Rent includes water and garbage collection. The building offers a pool, gym, lift and 24-hour security with ample parking.','65000','2','TWO_BEDROOM','2','2','Nairobi','Kilimani','Off Argwings Kodhek Road','-1.290906870285033','36.82309312971497',true,'Available','Available','Available','24-hour security, CCTV and controlled access','Grace Wanjiku','+254722334455','RESERVED','APPROVED',NULL,false,NULL,NULL,'52','2026-11-27T09:16:17.143Z','2026-11-27T09:16:17.143Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9z60040qxlo2xy8t9um','cmwyro9ui000dqxlock8okhiu','Bedsitter in Mugutha, Ruiru','bedsitter-ruiru-mugutha','A neat bedsitter in Mugutha with a private bathroom and kitchenette. The compound is quiet, with a shared water tank and a caretaker. Matatus to Ruiru town pass every few minutes.

Good option for a single working professional or student at nearby colleges.','6500','1','BEDSITTER','1','1','Ruiru','Mugutha',NULL,'-1.144321621456258','36.96677837854374',false,'Available','Available','Not available','Gated compound with a caretaker','James Mwangi','+254711223344','AVAILABLE','APPROVED',NULL,false,NULL,NULL,'102','2026-11-27T09:16:17.154Z','2026-11-27T09:16:17.154Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9zk0047qxloglw39idl','cmwyro9v2000hqxlomyrfys5o','1-bedroom apartment in Juja Gate','1-bedroom-juja-gate-maina','A one-bedroom apartment in a new block near Juja Gate. Separate lounge and kitchen, tiled floors throughout and a balcony. Water is available daily and the building has a generator for common areas.

Awaiting review — this listing is shown to the landlord and administrators only.','11000','1','ONE_BEDROOM','1','1','Juja','Juja Gate',NULL,'-1.103800258909158','37.01239974109085',false,'Available','Available','Available','Gated with a guard','Peter Otieno','+254733445566','AVAILABLE','PENDING',NULL,false,NULL,NULL,'126','2026-11-27T09:16:17.167Z','2026-11-27T09:16:17.167Z',NULL);
INSERT INTO "Property" VALUES ('cmwyro9zx004eqxlo8hqom4m7','cmwyro9vb000jqxlo7q0fxipd','Family house in Thika, Section 9','family-house-thika-section-9','A family house with three bedrooms, a large sitting room and a kitchen with a pantry. The compound is walled and has space for a kitchen garden and parking.

Waiting for moderator approval — this listing is not yet public.','40000','2','FAMILY_HOUSE','3','2','Thika','Section 9',NULL,'-1.036412081843822','37.06618791815617',false,'Available','Available','Available','Walled compound with a gate','Amina Hassan','+254744556677','AVAILABLE','PENDING',NULL,false,NULL,NULL,'14','2026-11-27T09:16:17.181Z','2026-11-27T09:16:17.181Z',NULL);
INSERT INTO "Property" VALUES ('cmwyroa08004lqxlonmsvvhns','cmwyro9v2000hqxlomyrfys5o','Studio in Kasarani, Sunton','studio-kasarani-sunton','A small studio unit in Sunton. The listing was rejected because the photos did not match the property and the rent was inconsistent with the description.','9500','1','STUDIO','1','1','Kasarani','Sunton',NULL,'-1.227120918584642','36.89407908141536',false,'Available','Available','Not available','Caretaker','Peter Otieno','+254733445566','AVAILABLE','REJECTED','Photos do not match the property description. Please upload clear photos of the actual unit.',false,NULL,NULL,'74','2026-11-27T09:16:17.192Z','2026-11-27T09:16:17.192Z',NULL);

-- Property images (41)
INSERT INTO "PropertyImage" VALUES ('cmwyro9vm000nqxlox847v825','cmwyro9vl000mqxloidajkqp4','/samples/house-1.jpg','Modern 2-bedroom apartment in Kamakis, Ruiru — photo 1','0','2026-11-27T09:16:17.025Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9vm000oqxloatvr7iwb','cmwyro9vl000mqxloidajkqp4','/samples/interior-1.jpg','Modern 2-bedroom apartment in Kamakis, Ruiru — photo 2','1','2026-11-27T09:16:17.025Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9vm000pqxlozhf58oh6','cmwyro9vl000mqxloidajkqp4','/samples/interior-2.jpg','Modern 2-bedroom apartment in Kamakis, Ruiru — photo 3','2','2026-11-27T09:16:17.025Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9vm000qqxlokzwe5ykr','cmwyro9vl000mqxloidajkqp4','/samples/house-7.jpg','Modern 2-bedroom apartment in Kamakis, Ruiru — photo 4','3','2026-11-27T09:16:17.025Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w00011qxloe21976x6','cmwyro9w00010qxlouoykgscc','/samples/house-2.jpg','Spacious bedsitter near JKUAT, Juja — photo 1','0','2026-11-27T09:16:17.040Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w00012qxloe0m3izjv','cmwyro9w00010qxlouoykgscc','/samples/interior-3.jpg','Spacious bedsitter near JKUAT, Juja — photo 2','1','2026-11-27T09:16:17.040Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w00013qxlohxw1b76c','cmwyro9w00010qxlouoykgscc','/samples/house-9.jpg','Spacious bedsitter near JKUAT, Juja — photo 3','2','2026-11-27T09:16:17.040Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w9001bqxlo4qh9ptla','cmwyro9w9001aqxlon8zr0ta3','/samples/house-3.jpg','3-bedroom maisonette with a private garden — photo 1','0','2026-11-27T09:16:17.049Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w9001cqxlohrbxdp79','cmwyro9w9001aqxlon8zr0ta3','/samples/interior-1.jpg','3-bedroom maisonette with a private garden — photo 2','1','2026-11-27T09:16:17.049Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w9001dqxlozycmzb0n','cmwyro9w9001aqxlon8zr0ta3','/samples/house-6.jpg','3-bedroom maisonette with a private garden — photo 3','2','2026-11-27T09:16:17.049Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9w9001eqxlocgr4u2pm','cmwyro9w9001aqxlon8zr0ta3','/samples/interior-2.jpg','3-bedroom maisonette with a private garden — photo 4','3','2026-11-27T09:16:17.049Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9wl001pqxlod4s9jrsf','cmwyro9wl001oqxlo0f6mifso','/samples/house-4.jpg','Affordable 1-bedroom in Mwiki, Kasarani — photo 1','0','2026-11-27T09:16:17.061Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9wl001qqxlo0it9k0ek','cmwyro9wl001oqxlo0f6mifso','/samples/interior-3.jpg','Affordable 1-bedroom in Mwiki, Kasarani — photo 2','1','2026-11-27T09:16:17.061Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9ww001xqxlob1p03r54','cmwyro9wv001wqxlovzaatfrw','/samples/house-5.jpg','Executive studio apartment in Roysambu — photo 1','0','2026-11-27T09:16:17.071Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9ww001yqxlowd7o4dkd','cmwyro9wv001wqxlovzaatfrw','/samples/interior-2.jpg','Executive studio apartment in Roysambu — photo 2','1','2026-11-27T09:16:17.071Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9ww001zqxlo2fi2vl98','cmwyro9wv001wqxlovzaatfrw','/samples/interior-3.jpg','Executive studio apartment in Roysambu — photo 3','2','2026-11-27T09:16:17.071Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9x40028qxloh2709j4m','cmwyro9x40027qxlovcihnkgf','/samples/house-8.jpg','4-bedroom family home in Kahawa Sukari — photo 1','0','2026-11-27T09:16:17.080Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9x40029qxlodd7utunp','cmwyro9x40027qxlovcihnkgf','/samples/interior-1.jpg','4-bedroom family home in Kahawa Sukari — photo 2','1','2026-11-27T09:16:17.080Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9x4002aqxlol8c3wkbr','cmwyro9x40027qxlovcihnkgf','/samples/house-3.jpg','4-bedroom family home in Kahawa Sukari — photo 3','2','2026-11-27T09:16:17.080Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9x5002bqxlotz69s1d5','cmwyro9x40027qxlovcihnkgf','/samples/interior-2.jpg','4-bedroom family home in Kahawa Sukari — photo 4','3','2026-11-27T09:16:17.080Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9xd002mqxlobed5yisg','cmwyro9xd002lqxlollbz51f4','/samples/house-10.jpg','Bedsitter in Thika town, Section 9 — photo 1','0','2026-11-27T09:16:17.089Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9xd002nqxlo2kz65zvz','cmwyro9xd002lqxlollbz51f4','/samples/interior-3.jpg','Bedsitter in Thika town, Section 9 — photo 2','1','2026-11-27T09:16:17.089Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9xz002tqxlojfwpqvje','cmwyro9xz002sqxlodw5qhule','/samples/house-11.jpg','2-bedroom apartment near Gateway Mall, Syokimau — photo 1','0','2026-11-27T09:16:17.110Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9xz002uqxloant5ff6l','cmwyro9xz002sqxlodw5qhule','/samples/interior-1.jpg','2-bedroom apartment near Gateway Mall, Syokimau — photo 2','1','2026-11-27T09:16:17.110Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9xz002vqxlo1elspri5','cmwyro9xz002sqxlodw5qhule','/samples/interior-2.jpg','2-bedroom apartment near Gateway Mall, Syokimau — photo 3','2','2026-11-27T09:16:17.110Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yd0036qxlobt5di0pq','cmwyro9yd0035qxlo9pv12xcy','/samples/house-12.jpg','3-bedroom house in Kitengela, Milimani — photo 1','0','2026-11-27T09:16:17.125Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yd0037qxlowoyo3yex','cmwyro9yd0035qxlo9pv12xcy','/samples/interior-3.jpg','3-bedroom house in Kitengela, Milimani — photo 2','1','2026-11-27T09:16:17.125Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yd0038qxlot90c76hi','cmwyro9yd0035qxlo9pv12xcy','/samples/house-2.jpg','3-bedroom house in Kitengela, Milimani — photo 3','2','2026-11-27T09:16:17.125Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yl003gqxlox2veijca','cmwyro9yl003fqxlojxut51e1','/samples/house-7.jpg','Commercial shop on Moi Avenue, Nairobi CBD — photo 1','0','2026-11-27T09:16:17.134Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yl003hqxloc46sbzdd','cmwyro9yl003fqxlojxut51e1','/samples/interior-3.jpg','Commercial shop on Moi Avenue, Nairobi CBD — photo 2','1','2026-11-27T09:16:17.134Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yv003nqxlogibhddb4','cmwyro9yv003mqxlo0zru49i0','/samples/house-1.jpg','Furnished 2-bedroom apartment in Kilimani — photo 1','0','2026-11-27T09:16:17.143Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yv003oqxlo72v5b5zn','cmwyro9yv003mqxlo0zru49i0','/samples/interior-1.jpg','Furnished 2-bedroom apartment in Kilimani — photo 2','1','2026-11-27T09:16:17.143Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yv003pqxlo434oza0a','cmwyro9yv003mqxlo0zru49i0','/samples/interior-2.jpg','Furnished 2-bedroom apartment in Kilimani — photo 3','2','2026-11-27T09:16:17.143Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9yv003qqxloheren2a8','cmwyro9yv003mqxlo0zru49i0','/samples/house-6.jpg','Furnished 2-bedroom apartment in Kilimani — photo 4','3','2026-11-27T09:16:17.143Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9z60041qxlophuftjgd','cmwyro9z60040qxlo2xy8t9um','/samples/house-9.jpg','Bedsitter in Mugutha, Ruiru — photo 1','0','2026-11-27T09:16:17.154Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9z60042qxlou93nhe6f','cmwyro9z60040qxlo2xy8t9um','/samples/interior-3.jpg','Bedsitter in Mugutha, Ruiru — photo 2','1','2026-11-27T09:16:17.154Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9zk0048qxloz5cq2h0z','cmwyro9zk0047qxloglw39idl','/samples/house-4.jpg','1-bedroom apartment in Juja Gate — photo 1','0','2026-11-27T09:16:17.167Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9zk0049qxlofcxm51pg','cmwyro9zk0047qxloglw39idl','/samples/interior-2.jpg','1-bedroom apartment in Juja Gate — photo 2','1','2026-11-27T09:16:17.167Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9zy004fqxlo527m77t6','cmwyro9zx004eqxlo8hqom4m7','/samples/house-6.jpg','Family house in Thika, Section 9 — photo 1','0','2026-11-27T09:16:17.181Z');
INSERT INTO "PropertyImage" VALUES ('cmwyro9zy004gqxlo1qucqj14','cmwyro9zx004eqxlo8hqom4m7','/samples/interior-1.jpg','Family house in Thika, Section 9 — photo 2','1','2026-11-27T09:16:17.181Z');
INSERT INTO "PropertyImage" VALUES ('cmwyroa08004mqxlomo0o2w6a','cmwyroa08004lqxlonmsvvhns','/samples/house-5.jpg','Studio in Kasarani, Sunton — photo 1','0','2026-11-27T09:16:17.192Z');

-- Property amenities (76)
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000rqxlogqrwchzc','cmwyro9vl000mqxloidajkqp4','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000sqxlo2scakgrn','cmwyro9vl000mqxloidajkqp4','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000tqxlo9qygu68b','cmwyro9vl000mqxloidajkqp4','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000uqxloreeevpzx','cmwyro9vl000mqxloidajkqp4','Secure compound');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000vqxlofkq5bezh','cmwyro9vl000mqxloidajkqp4','CCTV');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000wqxlov1bsmqa8','cmwyro9vl000mqxloidajkqp4','Balcony');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000xqxloha3paeqg','cmwyro9vl000mqxloidajkqp4','Built-in wardrobes');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9vm000yqxloozp147cg','cmwyro9vl000mqxloidajkqp4','Kitchen cabinets');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w00014qxlojn99puqx','cmwyro9w00010qxlouoykgscc','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w00015qxloid6ac9sd','cmwyro9w00010qxlouoykgscc','Hot shower');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w00016qxloaujqbkmf','cmwyro9w00010qxlouoykgscc','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w00017qxlo5dh1hi20','cmwyro9w00010qxlouoykgscc','Tiled floors');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w00018qxloma9amyq8','cmwyro9w00010qxlouoykgscc','Kitchen cabinets');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001fqxlorpwxz71g','cmwyro9w9001aqxlon8zr0ta3','Piped water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001gqxlow9khq9gh','cmwyro9w9001aqxlon8zr0ta3','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001hqxlogluwoylv','cmwyro9w9001aqxlon8zr0ta3','Solar backup');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001iqxlobxvqwc7n','cmwyro9w9001aqxlon8zr0ta3','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001jqxloyauayye6','cmwyro9w9001aqxlon8zr0ta3','Secure compound');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001kqxlo8ty8998h','cmwyro9w9001aqxlon8zr0ta3','Garden');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001lqxloxrhqm8r1','cmwyro9w9001aqxlon8zr0ta3','Servant quarters');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9w9001mqxloti6vx5aa','cmwyro9w9001aqxlon8zr0ta3','Built-in wardrobes');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9wl001rqxloj77f0jgk','cmwyro9wl001oqxlo0f6mifso','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9wl001sqxlor3ph0bst','cmwyro9wl001oqxlo0f6mifso','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9wl001tqxlomc6bw6bc','cmwyro9wl001oqxlo0f6mifso','Kitchen cabinets');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9wl001uqxlomdvrhxyt','cmwyro9wl001oqxlo0f6mifso','Tiled floors');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0020qxlo82lvt4ow','cmwyro9wv001wqxlovzaatfrw','Furnished');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0021qxlok7y44bsg','cmwyro9wv001wqxlovzaatfrw','Fibre internet');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0022qxloe71vz00g','cmwyro9wv001wqxlovzaatfrw','Lift');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0023qxlorahkfndj','cmwyro9wv001wqxlovzaatfrw','CCTV');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0024qxlo1dyhsq1p','cmwyro9wv001wqxlovzaatfrw','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ww0025qxloy53exbs4','cmwyro9wv001wqxlovzaatfrw','Hot shower');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002cqxlozsp2upve','cmwyro9x40027qxlovcihnkgf','Piped water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002dqxlov3f5hay4','cmwyro9x40027qxlovcihnkgf','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002eqxlorlu38pjv','cmwyro9x40027qxlovcihnkgf','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002fqxloidr2h1js','cmwyro9x40027qxlovcihnkgf','Secure compound');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002gqxloqpc3ze03','cmwyro9x40027qxlovcihnkgf','Garden');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002hqxlo71sg56ni','cmwyro9x40027qxlovcihnkgf','Servant quarters');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002iqxlo01znx7z8','cmwyro9x40027qxlovcihnkgf','Built-in wardrobes');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9x5002jqxlo2yzisn8z','cmwyro9x40027qxlovcihnkgf','Fibre internet');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xe002oqxloxupa8lqi','cmwyro9xd002lqxlollbz51f4','Piped water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xe002pqxlodehc04gg','cmwyro9xd002lqxlollbz51f4','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xe002qqxlomgktmb4a','cmwyro9xd002lqxlollbz51f4','Tiled floors');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz002wqxlot43azllp','cmwyro9xz002sqxlodw5qhule','Swimming pool');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz002xqxlo7alplj51','cmwyro9xz002sqxlodw5qhule','Gym');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz002yqxlo0pyf2p46','cmwyro9xz002sqxlodw5qhule','Lift');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz002zqxlod4ewpksc','cmwyro9xz002sqxlodw5qhule','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz0030qxloq87ovmcn','cmwyro9xz002sqxlodw5qhule','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz0031qxlovjff8qlt','cmwyro9xz002sqxlodw5qhule','CCTV');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz0032qxloglw8r89d','cmwyro9xz002sqxlodw5qhule','Balcony');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9xz0033qxlo2ufe20a6','cmwyro9xz002sqxlodw5qhule','Fibre internet');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yd0039qxlo64qc4iqs','cmwyro9yd0035qxlo9pv12xcy','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yd003aqxlopfj8u2jp','cmwyro9yd0035qxlo9pv12xcy','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yd003bqxlop7o6mttu','cmwyro9yd0035qxlo9pv12xcy','Secure compound');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yd003cqxlox30xb72h','cmwyro9yd0035qxlo9pv12xcy','Kitchen cabinets');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yd003dqxloakrp76z1','cmwyro9yd0035qxlo9pv12xcy','Built-in wardrobes');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ym003iqxloq0r0iaah','cmwyro9yl003fqxlojxut51e1','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ym003jqxloxoe77o5e','cmwyro9yl003fqxlojxut51e1','CCTV');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9ym003kqxlojoituy4m','cmwyro9yl003fqxlojxut51e1','Wheelchair accessible');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003rqxloz6hbs4jh','cmwyro9yv003mqxlo0zru49i0','Furnished');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003sqxlon056o8zf','cmwyro9yv003mqxlo0zru49i0','Swimming pool');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003tqxlo298u96pp','cmwyro9yv003mqxlo0zru49i0','Gym');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003uqxlo5rxfa6go','cmwyro9yv003mqxlo0zru49i0','Lift');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003vqxlol28lo3vr','cmwyro9yv003mqxlo0zru49i0','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003wqxlo46quvtwk','cmwyro9yv003mqxlo0zru49i0','CCTV');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003xqxlo1j7a9m74','cmwyro9yv003mqxlo0zru49i0','Fibre internet');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9yv003yqxlotsrmnjep','cmwyro9yv003mqxlo0zru49i0','Hot shower');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9z70043qxloo697zkc2','cmwyro9z60040qxlo2xy8t9um','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9z70044qxlozfc1aeth','cmwyro9z60040qxlo2xy8t9um','Prepaid electricity');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9z70045qxlosdkm4qkr','cmwyro9z60040qxlo2xy8t9um','Tiled floors');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zk004aqxlob8coiog6','cmwyro9zk0047qxloglw39idl','Borehole water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zk004bqxlon6s1b16f','cmwyro9zk0047qxloglw39idl','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zk004cqxlobcco1qbb','cmwyro9zk0047qxloglw39idl','Balcony');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zy004hqxlosoxertyb','cmwyro9zx004eqxlo8hqom4m7','Piped water');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zy004iqxlo9bmb8dm5','cmwyro9zx004eqxlo8hqom4m7','Parking');
INSERT INTO "PropertyAmenity" VALUES ('cmwyro9zy004jqxloo9hf1qsq','cmwyro9zx004eqxlo8hqom4m7','Garden');
INSERT INTO "PropertyAmenity" VALUES ('cmwyroa08004nqxlok5abtbsg','cmwyroa08004lqxlonmsvvhns','Prepaid electricity');

-- Favorites (3)
INSERT INTO "Favorite" VALUES ('cmwyroa0g004pqxlo8qxhtesh','cmwyro9tv0009qxlo82eokb64','cmwyro9vl000mqxloidajkqp4','2026-11-27T09:16:17.201Z');
INSERT INTO "Favorite" VALUES ('cmwyroa0o004rqxlof088pp0c','cmwyro9tv0009qxlo82eokb64','cmwyro9w9001aqxlon8zr0ta3','2026-11-27T09:16:17.208Z');
INSERT INTO "Favorite" VALUES ('cmwyroa0v004tqxlowq7cq3a0','cmwyro9tv0009qxlo82eokb64','cmwyro9x40027qxlovcihnkgf','2026-11-27T09:16:17.215Z');

-- Conversations (1)
INSERT INTO "Conversation" VALUES ('cmwyroa1b004vqxlo3jboao4k','cmwyro9vl000mqxloidajkqp4','cmwyro9tv0009qxlo82eokb64','cmwyro9ui000dqxlock8okhiu','2026-11-27T09:16:17.230Z','2026-11-27T09:16:17.232Z');

-- Messages (4)
INSERT INTO "Message" VALUES ('cmwyroa1b004xqxlo7db7xsca','cmwyroa1b004vqxlo3jboao4k','cmwyro9tv0009qxlo82eokb64','Hello James, I saw your two-bedroom in Kamakis. Is it still available for a December move-in?','2026-11-27T11:39:22.373Z','2026-11-26T07:16:17.230Z');
INSERT INTO "Message" VALUES ('cmwyroa1b004yqxlodrgduah0','cmwyroa1b004vqxlo3jboao4k','cmwyro9ui000dqxlock8okhiu','Hi Brian, yes it is available from 1 December. The rent is KSh 22,000 with a one-month deposit. Would you like to view it this weekend?','2026-11-26T12:16:17.230Z','2026-11-26T11:16:17.230Z');
INSERT INTO "Message" VALUES ('cmwyroa1b004zqxloavaze2oi','cmwyroa1b004vqxlo3jboao4k','cmwyro9tv0009qxlo82eokb64','That works. Saturday morning would be ideal — around 10am?','2026-11-27T11:39:22.373Z','2026-11-26T13:16:17.230Z');
INSERT INTO "Message" VALUES ('cmwyroa1c0050qxloobn3ml7n','cmwyroa1b004vqxlo3jboao4k','cmwyro9ui000dqxlock8okhiu','Saturday 10am is fine. I will send the exact location on Friday evening.','2026-11-27T11:39:22.249Z','2026-11-27T08:31:17.230Z');

-- Viewings (3)
INSERT INTO "Viewing" VALUES ('cmwyroa1s0054qxlodsyofryj','cmwyro9vl000mqxloidajkqp4','cmwyro9tv0009qxlo82eokb64','cmwyro9ui000dqxlock8okhiu','2026-11-30T09:16:17.245Z','10:00 AM – 12:00 PM','I would like to view on Saturday morning.','PENDING',NULL,NULL,'2026-11-27T09:16:17.248Z','2026-11-27T09:16:17.248Z');
INSERT INTO "Viewing" VALUES ('cmwyroa250056qxloxkwif2l2','cmwyro9w9001aqxlon8zr0ta3','cmwyro9u8000bqxlooyj71f3i','cmwyro9uv000fqxlopoxekibh','2026-11-29T09:16:17.245Z','2:00 PM – 4:00 PM','Coming with my husband.','ACCEPTED',NULL,'2026-11-27T09:16:17.260Z','2026-11-27T09:16:17.261Z','2026-11-27T09:16:17.261Z');
INSERT INTO "Viewing" VALUES ('cmwyroa2c0058qxlosxljnxjl','cmwyro9x40027qxlovcihnkgf','cmwyro9u8000bqxlooyj71f3i','cmwyro9vb000jqxlo7q0fxipd','2026-11-23T09:16:17.245Z','10:00 AM – 12:00 PM','Thank you for the tour.','COMPLETED',NULL,'2026-11-27T09:16:17.267Z','2026-11-27T09:16:17.268Z','2026-11-27T09:16:17.268Z');

-- Reports (1)
INSERT INTO "Report" VALUES ('cmwyroa2k005aqxlodd8yhenb','cmwyroa08004lqxlonmsvvhns','cmwyro9tv0009qxlo82eokb64','Wrong or misleading information','The photos look like they were taken from a different listing and the rent does not match what I was told on the phone.','DISMISSED','No policy violation found.','cmwyro9ti0008qxlosmgwfble','2026-11-27T09:16:17.276Z','2026-11-27T12:45:32.215Z');

-- Verification requests (2)
INSERT INTO "VerificationRequest" VALUES ('cmwyroa2t005cqxlo8z716iod','cmwyro9v2000hqxlomyrfys5o',NULL,'Submitted national ID and a copy of the title deed for the Kasarani unit.','PENDING',NULL,NULL,'2026-11-27T09:16:17.285Z');
INSERT INTO "VerificationRequest" VALUES ('cmwyz6f8c000bqxzsovixjy34','cmwyro9v2000hqxlomyrfys5o',NULL,NULL,'APPROVED','Verified by administrator','2026-11-27T12:46:21.079Z','2026-11-27T12:46:21.083Z');

-- Notifications (3)
INSERT INTO "Notification" VALUES ('cmwyroa1k0052qxloh8gbwtrs','cmwyro9ui000dqxlock8okhiu','MESSAGE','New inquiry from Brian Kimani','Modern 2-bedroom apartment in Kamakis, Ruiru','/landlord/messages/cmwyroa1b004vqxlo3jboao4k',NULL,'2026-11-27T09:16:17.240Z');
INSERT INTO "Notification" VALUES ('cmwyz5djl0005qxzskevswzp4','cmwyro9tv0009qxlo82eokb64','SYSTEM','We reviewed your report','No policy violation found.',NULL,NULL,'2026-11-27T12:45:32.240Z');
INSERT INTO "Notification" VALUES ('cmwyz6f8s000dqxzsx4mt7yxr','cmwyro9v2000hqxlomyrfys5o','VERIFICATION','You are a verified landlord','Your listings now show the verified badge.','/landlord',NULL,'2026-11-27T12:46:21.100Z');

-- Audit logs (3)
INSERT INTO "AuditLog" VALUES ('cmwyz4o370003qxzsnailqslz','cmwyro9ti0008qxlosmgwfble','USER_LOGIN','User','cmwyro9ti0008qxlosmgwfble',NULL,'2026-11-27T12:44:59.251Z');
INSERT INTO "AuditLog" VALUES ('cmwyz5dk00007qxzskt7ervru','cmwyro9ti0008qxlosmgwfble','REPORT_DISMISSED','Report','cmwyroa2k005aqxlodd8yhenb','{"note":"No policy violation found."}','2026-11-27T12:45:32.256Z');
INSERT INTO "AuditLog" VALUES ('cmwyz6f96000fqxzscf2zeafi','cmwyro9ti0008qxlosmgwfble','USER_VERIFY_LANDLORD','User','cmwyro9v2000hqxlomyrfys5o',NULL,'2026-11-27T12:46:21.112Z');

-- Daily view tallies (1)
INSERT INTO "PropertyViewDaily" VALUES ('cmwzdrz0l0001qx1cazp6qq5q','cmwyro9vl000mqxloidajkqp4','2026-11-27','1');