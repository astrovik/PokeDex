==============================================================================
ESTRUCTURA DEL PROYECTO: POKÉMART (SISTEMA POKÉDEX LOCAL)
==============================================================================
Este documento define la organización de archivos y lógica de guardado para la 
base de datos de coleccionista. Utiliza el puerto manual para aislar datos.

PUERTO ASIGNADO (MANUAL): 7834 
Configurado en: .vscode/settings.json
------------------------------------------------------------------------------

RAÍZ DEL PROYECTO/
│
├── index.html           # Interfaz principal y Panel de Administración.
│
├── .vscode/             # CONFIGURACIÓN DEL EDITOR (Oculto en Mac)
│   └── settings.json    # Bloqueo del puerto 7834 para evitar conflictos.
│
├── css/                 # CARPETA DE ESTILOS (main, shop, admin, responsive).
│
├── js/                  # CARPETA DE LÓGICA
│   ├── data.js          # LocalStorage ('pokemart_catalogo') e imagen por defecto.
│   ├── utils.js         # Modales, alertas y confirmaciones.
│   ├── shop.js          # Buscador de la tienda y lógica del carrito.
│   └── admin.js         # Gestión de inventario, rutas y reordenamiento.
│
└── img/                 # CARPETA DE IMÁGENES (ORGANIZACIÓN MANUAL)
    │
    ├── categorias/      # [MINÚSCULAS] Portadas generales (ej: kanto.jpg, items.jpg).
    │
    └── [CATEGORIA]/     # [MAYÚSCULAS - NOMBRE DEL POKÉMON, ITEM O TRAINER]
        │
        │   --- LÓGICA DE ORGANIZACIÓN ---
        │   * Carpeta por Categoría: El nombre de la carpeta es el nombre del 
        │     Pokémon o Item (Ej: PIKACHU, CHARIZARD, POTION).
        │   * Función de Edición: Sirve para filtrar en la web y facilitar la búsqueda.
        │
        │   --- NOMENCLATURA DE ARCHIVOS ---
        │   Formato: [NOMBRE]-[EDICION]-[CODIGO]-[RAREZA].ext
        │   
        │   * EDICIÓN: Siglas técnicas (Ej: MEG para Mega Evolution).
        │   * RAREZA: Se aplica a todo tipo de cartas (Pokémon, Item, Trainer).
        │   * PROMOS: Caso especial donde se omite el campo de rareza.
        │
        ├── M-VENUSAUR-MEG-002-HOLO.jpg   # Ejemplo dentro de carpeta [VENUSAUR]
        └── PIKACHU-PR-027.png            # Ejemplo dentro de carpeta [PIKACHU]

==============================================================================
NOTAS TÉCNICAS Y SEGURIDAD
==============================================================================
1. IMAGEN POR DEFECTO:
   Si el campo de imagen se deja vacío, se usa la Pokéball de GitHub:
   https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png

2. PREVENCIÓN DE CONFLICTOS:
   Al fijar el puerto 7834, los datos de 'pokemart_catalogo' en LocalStorage 
   no se mezclarán con otros proyectos que usen puertos distintos.

3. MIGRACIÓN FUTURA (RASPBERRY PI + POCKETBASE):
   * Las carpetas 'img/' serán gestionadas automáticamente por el servidor.
   * Se reemplazará LocalStorage por el SDK de PocketBase en 'data.js'.
   * Se mantendrá la nomenclatura de archivos para orden interno.
==============================================================================