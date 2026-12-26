/* Platos: [id, nombre, cómo, kcal aprox, proteína g aprox, ingredientes "producto|sección", etiquetas]
   Etiquetas: t = idea de Teo, r = rápido, l = se puede llevar, v = verdura escondida, x = quita antojo */
window.COMIDA = {
  desayuno: [
    ['d7', 'Bocadillo de jamón, listo de la noche antes', 'Pan integral con tomate rallado, un hilo de aceite y 50 g de jamón sin tocino. Se prepara al fregar la cena y te lo llevas. Con el café, cero minutos.', 390, 25, 'Pan integral|Panadería;Jamón serrano|Nevera;Tomate rallado|Nevera', 'r l'],
    ['d8', 'Café, plátano y yogur proteico bebible', 'Para salir por la puerta. No hay que cocinar ni sentarse.', 300, 24, 'Plátanos|Fruta;Yogur proteico bebible|Nevera', 'r l'],
    ['d9', 'Tostada de tomate, aceite y pavo', 'Tres minutos: pan, tomate rallado, aceite y tres lonchas de pavo. Una manzana para media mañana.', 380, 20, 'Pan integral|Panadería;Tomate rallado|Nevera;Pechuga de pavo|Nevera;Manzanas|Fruta', 'r l'],
    ['d1', 'Tostadas con pollo 99 % y tomate', 'Dos rebanadas de pan integral, pechuga de pollo loncheada, tomate rallado y un chorrito de aceite. Café con leche.', 380, 26, 'Pan integral|Panadería;Pechuga de pollo 99 %|Nevera;Tomate rallado|Nevera', 't r'],
    ['d2', 'Batido de plátano y cacahuete', 'Un plátano, leche o bebida de almendras, un cazo de proteína de vainilla y una cucharada de crema de cacahuete.', 400, 32, 'Plátanos|Fruta;Proteína en polvo|Despensa;Crema de cacahuete|Despensa;Leche|Nevera', 't r x'],
    ['d3', 'Pan con jamón serrano y aceite', 'Dos rebanadas, 40 g de jamón sin tocino, tomate rallado y aceite. Café.', 370, 22, 'Pan integral|Panadería;Jamón serrano|Nevera;Tomate rallado|Nevera', 't r'],
    ['d4', 'Tortilla francesa en pan tostado', 'Dos huevos, un poco de queso y dos tostadas. El desayuno del día de tirada larga.', 430, 26, 'Huevos|Nevera;Queso en lonchas ligero|Nevera;Pan integral|Panadería', 'r'],
    ['d5', 'Yogur con avena, miel y nueces', 'Yogur griego ligero o proteico, 40 g de avena, una cucharadita de miel y un puñado de nueces.', 380, 22, 'Yogur proteico|Nevera;Copos de avena|Despensa;Nueces|Despensa;Miel|Despensa', 'r x'],
    ['d6', 'Sándwich de lomo y queso', 'Pan integral, 40 g de lomo embuchado y una loncha de queso.', 390, 26, 'Pan integral|Panadería;Lomo embuchado|Nevera;Queso en lonchas ligero|Nevera', 't r l']
  ],
  comida: [
    ['c1', 'Arroz con pollo', '70 g de arroz en crudo, 200 g de pechuga a tacos y sofrito de tomate triturado. Fruta.', 620, 50, 'Arroz|Despensa;Pechuga de pollo|Carne;Tomate triturado|Despensa;Fruta de temporada|Fruta', 'l'],
    ['c2', 'Lentejas pasadas con jamón y arroz', 'La verdura del guiso, triturada con el caldo: ni se ve. Con 30 g de jamón y un poco de arroz.', 560, 30, 'Lentejas|Despensa;Zanahorias|Verdura para triturar;Cebolla|Verdura para triturar;Jamón en taquitos|Nevera;Arroz|Despensa', 'v l'],
    ['c3', 'Macarrones con boloñesa camuflada', '80 g de pasta, 150 g de ternera magra y salsa de tomate con zanahoria y calabacín triturados.', 640, 45, 'Pasta integral|Despensa;Carne picada de ternera magra|Carne;Tomate triturado|Despensa;Zanahorias|Verdura para triturar;Calabacín|Verdura para triturar', 'v l'],
    ['c4', 'Filete de ternera con patatas de airfryer', 'Filete de 180 g a la plancha y 250 g de patatas en airfryer con una cucharadita de aceite.', 600, 45, 'Filetes de ternera|Carne;Patatas|Fruta', 'r'],
    ['c5', 'Crema de lentejas y arroz de bolsita', 'Crema de lentejas de Mercadona, bolsita de arroz, chorrito de vinagre y dos mandarinas.', 480, 19, 'Crema de lentejas preparada|Nevera;Arroz en bolsita|Despensa;Mandarinas|Fruta', 't r l v'],
    ['c6', 'Pimientos rellenos de bacalao', 'Los de Mercadona que te gustan, con arroz blanco. Tu ración de pescado de la semana.', 560, 26, 'Pimientos rellenos de bacalao|Congelado;Arroz|Despensa', 'r'],
    ['c7', 'Hamburguesa casera al plato', 'Dos hamburguesas magras de 100 g, huevo a la plancha y patatas de airfryer.', 660, 50, 'Hamburguesas de ternera magra|Carne;Huevos|Nevera;Patatas|Fruta', 'r x'],
    ['c8', 'Garbanzos con pollo y pimentón', 'Un bote de garbanzos lavado, 150 g de pollo, tomate frito casero y pimentón. En sartén, 12 minutos.', 580, 48, 'Garbanzos cocidos|Despensa;Pechuga de pollo|Carne;Tomate triturado|Despensa', 'r l'],
    ['c9', 'Lomo de cerdo con puré de patata y calabaza', '200 g de lomo a la plancha. Puré con mitad patata, mitad calabaza: sabe a patata.', 560, 48, 'Lomo de cerdo fresco|Carne;Patatas|Fruta;Calabaza|Verdura para triturar', 'v'],
    ['c11', 'Alubias con pollo y pimentón', 'Un bote de alubias, 120 g de pollo y sofrito triturado. Sale para dos días.', 570, 44, 'Alubias cocidas|Despensa;Pechuga de pollo|Carne;Tomate triturado|Despensa;Cebolla|Verdura para triturar', 'l v'],
    ['c12', 'Cocido ligero', 'Garbanzos, morcillo, pollo y un trozo pequeño de chorizo para dar sabor. Sopa con el caldo desgrasado y la zanahoria batida dentro.', 650, 48, 'Garbanzos cocidos|Despensa;Morcillo de ternera|Carne;Pechuga de pollo|Carne;Zanahorias|Verdura para triturar;Fideos|Despensa', 'v l'],
    ['c10', 'Paella o arroz preparado y plátano', 'Bandeja de Listo para Comer. Para los días imposibles, mejor esto que un kebab.', 640, 25, 'Arroz preparado|Nevera;Plátanos|Fruta', 't r']
  ],
  cena: [
    ['n1', 'Fajitas de pollo', 'Dos tortillas integrales, 180 g de pollo especiado, salsa mexicana y queso rallado ligero. Con pimiento, solo si te apetece.', 520, 46, 'Tortillas integrales|Panadería;Pechuga de pollo|Carne;Salsa mexicana de tomate|Despensa;Queso rallado ligero|Nevera', 't x'],
    ['n2', 'Huevos rotos con jamón', 'Dos huevos a la plancha, 200 g de patata en airfryer y 40 g de jamón.', 480, 28, 'Huevos|Nevera;Patatas|Fruta;Jamón serrano|Nevera', 't r x'],
    ['n3', 'Crema de calabacín con pollo', 'Crema con quesitos ligeros (calabacín, patata y puerro, todo triturado) y pechuga a la plancha.', 430, 42, 'Calabacín|Verdura para triturar;Puerro|Verdura para triturar;Quesitos ligeros|Nevera;Pechuga de pollo|Carne', 'v'],
    ['n4', 'Kebab casero', 'Pan de pita, 180 g de pollo con comino y pimentón, y salsa de yogur con ajo. Mismo antojo y, a ojo, la mitad de calorías.', 480, 45, 'Pan de pita|Panadería;Pechuga de pollo|Carne;Yogur natural|Nevera', 'x'],
    ['n5', 'Merluza rebozada en airfryer', 'La de Mercadona, sin freír. Con patata cocida o crema.', 460, 28, 'Merluza rebozada|Congelado;Patatas|Fruta', 'r'],
    ['n6', 'Tortilla de patata ligera', 'Patata hecha en microondas y tres huevos. Sale para dos veces.', 450, 24, 'Huevos|Nevera;Patatas|Fruta', 'l'],
    ['n7', 'Pizza casera en tortilla', 'Tortilla integral, tomate, mozzarella ligera y pavo. Seis minutos de airfryer.', 430, 34, 'Tortillas integrales|Panadería;Tomate triturado|Despensa;Mozzarella ligera|Nevera;Pechuga de pavo|Nevera', 'r x'],
    ['n8', 'Salmorejo con huevo y jamón', 'Es verdura, pero se bebe. Con huevo duro, jamón y una tostada.', 440, 24, 'Salmorejo preparado|Nevera;Huevos|Nevera;Jamón en taquitos|Nevera;Pan integral|Panadería', 'r v'],
    ['n9', 'Sándwich caliente de pollo y guacamole', 'Pan integral, pechuga a la plancha y guacamole.', 480, 40, 'Pan integral|Panadería;Pechuga de pollo|Carne;Guacamole|Nevera', 't r']
  ],
  snack: [
    ['s1', 'Natillas proteicas de chocolate', 'Lo dulce después de cenar, resuelto.', 120, 13, 'Natillas proteicas|Nevera', 't r x'],
    ['s2', 'Manzana, melón o plátano con frutos secos', '25 g de frutos secos, pesados. A ojo siempre son 60.', 230, 6, 'Manzanas|Fruta;Frutos secos|Despensa', 't r l'],
    ['s3', 'Tortitas de arroz con pavo', 'Tres tortitas y 60 g de pavo.', 170, 15, 'Tortitas de arroz|Despensa;Pechuga de pavo|Nevera', 't r l'],
    ['s4', 'Dos onzas de chocolate 85 % y café', 'Partidas y servidas en un plato. La tableta se queda en el armario.', 130, 2, 'Chocolate 85 %|Despensa', 'r x'],
    ['s5', 'Plátano y yogur', 'Antes de entrenar.', 190, 9, 'Plátanos|Fruta;Yogur natural|Nevera', 'r'],
    ['s6', 'Palomitas caseras', '25 g de maíz con muy poco aceite. Para la peli, en lugar de la bolsa de patatas.', 140, 3, 'Maíz para palomitas|Despensa', 'r x']
  ],
  habitos: [['dulce', 'Sin dulces ni bollería'], ['picar', 'Sin picar entre horas'], ['basura', 'Sin kebab ni comida rápida'], ['agua', 'Dos litros de agua'], ['prote', 'Proteína en las tres comidas']],
  antojos: [
    ['Kebab', 'Kebab casero en pita', 'Pollo especiado y salsa de yogur. 15 minutos.', 'n4'],
    ['Pizza', 'Pizza en tortilla integral', 'Seis minutos en la airfryer.', 'n7'],
    ['Hamburguesa', 'Hamburguesa al plato', 'Carne magra, huevo y patatas de airfryer.', 'c7'],
    ['Dulce tras cenar', 'Natillas proteicas', 'O dos onzas de chocolate 85 %.', 's1'],
    ['Patatas fritas de bolsa', 'Palomitas caseras', 'Un bol entero por unas 140 kcal.', 's6'],
    ['Bollo a media mañana', 'Batido de plátano y cacahuete', 'Dulce, frío y llena de verdad.', 'd2']
  ],
  reglas: [
    ['Una comida libre a la semana', 'Kebab, pizza o postre: elígela tú y disfrútala. Una, planificada, no rompe nada. Siete improvisadas, sí.'],
    ['Lo que no está en casa no se come', 'La batalla se gana en el supermercado. La lista de la compra de esta sección no lleva nada que picar.'],
    ['Proteína primero', 'Pollo, ternera, huevos, lomo, legumbre. Sacia más y protege el músculo mientras adelgazas.'],
    ['Verdura que no se ve', 'Triturada en salsa, crema o guiso. No tiene que gustarte la verdura: tiene que estar.'],
    ['Tirada larga, come', 'Los sábados de más de 15 km no son día de dieta. Desayuna, lleva comida y repón después.']
  ]
};
