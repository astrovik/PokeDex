// --- DATA.JS ---
let totalPokedollars = 0;
let carritoItems = []; 
let isAdminMode = false;
let itemSeleccionadoParaCarrito = null;

let editTarget = null;
let accionPendiente = null; 

const DEFAULT_IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';

// --- GESTIÓN DEL CATÁLOGO ---
let catalogo = JSON.parse(localStorage.getItem('pokemart_catalogo')) || {
    'POKEBALLS': {
        img: DEFAULT_IMG,
        items: [{ nombre: 'Poké Ball', precio: 200, img: DEFAULT_IMG, stock: 20, codigo: '004/165', edicion: '151 (MEW)', rareza: 'Common' }]
    }
};

// Normalización de datos antiguos
Object.keys(catalogo).forEach(cat => {
    if(!catalogo[cat].img) catalogo[cat].img = DEFAULT_IMG;
    catalogo[cat].items.forEach(item => {
        if(item.stock === undefined) item.stock = 10;
        if(item.codigo === undefined) item.codigo = '';
        if(item.edicion === undefined) item.edicion = '';
        if(item.rareza === undefined) item.rareza = '';
        if(!item.img) item.img = DEFAULT_IMG;
    });
});

let historialVentas = JSON.parse(localStorage.getItem('pokemart_ventas')) || [];

// --- GESTIÓN DE EDICIONES (Sets) ---
const edicionesIniciales = [
    "Phantasmal Flames (PFL)", "Mega Evolution Energy (MEE)", "Mega Evolution (MEG)", "Mega Evolution Promos (MEP)",
    "White Flare (WHT)", "Black Bolt (BLK)", "Destined Rivals (DRI)", "Journey Together (JTG)", "Prismatic Evolutions (PRE)",
    "Surging Sparks (SSP)", "Stellar Crown (SCR)", "Shrouded Fable (SFA)", "Twilight Masquerade (TWM)", "Temporal Forces (TEF)",
    "Paldean Fates (PAF)", "Paradox Rift (PAR)", "151 (MEW)", "McDonald’s Match Battle 2023 (M23)", "Obsidian Flames (OBF)",
    "Paldea Evolved (PAL)", "Scarlet & Violet Energy (SVE)", "Scarlet & Violet (SVI)", "Scarlet & Violet Promos (SVP)",
    "Crown Zenith (CRZ)", "Silver Tempest (SIT)", "Lost Origin (LOR)", "McDonald’s Collection 2022 (MCD22)", "Pokémon GO (PGO)",
    "Astral Radiance (ASR)", "Sword & Shield Energy (Brilliant Stars)", "Brilliant Stars (BRS)", "Fusion Strike (FST)",
    "Celebrations (CEL)", "Evolving Skies (EVS)", "Chilling Reign (CRE)", "Battle Styles (BST)", "Shining Fates (SHF)",
    "Vivid Voltage (VIV)", "Champion’s Path (CPA)", "Darkness Ablaze (DAA)", "Rebel Clash (RCL)", "Sword & Shield (SSH)",
    "Sword & Shield Energy", "Pokémon Futsal Promos 2020 (FUT20)", "Sword & Shield Promos", "Cosmic Eclipse (CEC)",
    "McDonald’s Collection 2019 (MCD19)", "Hidden Fates (HIF)", "Unified Minds (UNM)", "Unbroken Bonds (UNB)",
    "Detective Pikachu (DET)", "Team Up (TEU)", "Sun & Moon Energy (Team Up)", "Lost Thunder (LOT)", "Dragon Majesty (DRM)",
    "Celestial Storm (CES)", "Forbidden Light (FLI)", "Ultra Prism (UPR)", "Crimson Invasion (CIN)", "Shining Legends (SLG)",
    "Burning Shadows (BUS)", "Guardians Rising (GRI)", "Sun & Moon Trainer Kit—Lycanroc (TK10L)", "Sun & Moon Trainer Kit—Alolan Raichu (TK10A)",
    "Sun & Moon (SUM)", "Sun & Moon Energy", "Sun & Moon Promos (SMP)", "Evolutions (EVO)", "McDonald’s Collection 2016 (MCD16)",
    "Steam Siege (STS)", "Fates Collide (FCO)", "XY Trainer Kit—Suicune (TK9S)", "XY Trainer Kit—Pikachu Libre (TK9P)",
    "Generations (GEN)", "BREAKpoint (BKP)", "BREAKthrough (BKT)", "Ancient Origins (AOR)", "Roaring Skies (ROS)",
    "XY Trainer Kit—Latios (TK8O)", "XY Trainer Kit—Latias (TK8A)", "Double Crisis (DCR)", "Primal Clash (PRC)",
    "Phantom Forces (PHF)", "XY Trainer Kit—Wigglytuff (TK7B)", "XY Trainer Kit—Bisharp (TK7A)", "Furious Fists (FFI)",
    "Flashfire (FLF)", "XY Trainer Kit—Sylveon (TK6S)", "XY Trainer Kit—Noivern (TK6N)", "XY (XY)", "XY Energy (2013 Unnumbered)",
    "Kalos Starter Set (KSS)", "XY Promos (XYP)", "Legendary Treasures (LTR)", "Plasma Blast (PLB)", "Plasma Freeze (PLF)",
    "Plasma Storm (PLS)", "Boundaries Crossed (BCR)", "Dragon Vault (DRV)", "Dragons Exalted (DRX)", "McDonald’s Collection 2012 (MCD12)",
    "Dark Explorers (DEX)", "Next Destinies (NXD)", "Noble Victories (NVI)", "Black & White Trainer Kit—Zoroark (TK5Z)",
    "Black & White Trainer Kit—Excadrill (TK5E)", "Emerging Powers (EPO)", "McDonald’s Collection 2011 (MCD11)",
    "Black & White Energy (2011 Unnumbered)", "Black & White (BLW)", "Black & White Promos (BWP)", "Call of Legends (CL)",
    "Triumphant (TM)", "Undaunted (UD)", "Unleashed (UL)", "HS Trainer Kit—Raichu (TK4R)", "HS Trainer Kit—Gyarados (TK4G)",
    "HS Energy (2010 Unnumbered)", "HeartGold & SoulSilver (HS)", "HeartGold & SoulSilver Promos", "Rumble (RM)", "Arceus (AR)",
    "Supreme Victors (SV)", "Rising Rivals (RR)", "POP Series 9 (P9)", "Platinum (PL)", "Stormfront (SF)", "POP Series 8 (P8)",
    "Legends Awakened (LA)", "Majestic Dawn (MD)", "POP Series 7 (P7)", "Great Encounters (GE)", "Secret Wonders (SW)",
    "Diamond & Pearl Trainer Kit—Manaphy (TK3M)", "Diamond & Pearl Trainer Kit—Lucario (TK3L)", "POP Series 6 (P6)",
    "Mysterious Treasures (MT)", "Diamond & Pearl (DP)", "Diamond & Pearl Promos", "Skyridge (SK)", "Aquapolis (AQ)",
    "Expedition (EX)", "Neo Destiny (N4)", "Neo Revelation (N3)", "Neo Discovery (N2)", "Neo Genesis (N1)", "Gym Challenge (G2)",
    "Gym Heroes (G1)", "Team Rocket (RO)", "Base Set 2 (B2)", "Fossil (FO)", "Jungle (JU)", "Base Set (BS)", "POP Series 5 (P5)",
    "POP Series 4 (P4)", "POP Series 3 (P3)", "POP Series 2 (P2)", "POP Series 1 (P1)", "Nintendo Black Star Promos",
    "Wizards Black Star Promos", "EX Trainer Kit—Plusle (TK2P)", "EX Trainer Kit—Minun (TK2M)", "EX Trainer Kit—Latios (TK1O)",
    "EX Trainer Kit—Latias (TK1A)", "McDonald’s Collection 2021 (MCD21)", "World Collection", "Box Topper", "Legendary Collection (LC)",
    "Southern Islands (SI)", "Best of Game", "Miscellaneous", "Victory Medals", "Pokémon Trading Card Game Classic—Venusaur (CLV)",
    "Pokémon Trading Card Game Classic—Charizard (CLC)", "Pokémon Trading Card Game Classic—Blastoise (CLB)", "Shiny Vault"
];

let listaEdiciones = JSON.parse(localStorage.getItem('pokemart_ediciones')) || edicionesIniciales;
listaEdiciones.sort();

function guardarEdicionesEnStorage() {
    listaEdiciones.sort();
    localStorage.setItem('pokemart_ediciones', JSON.stringify(listaEdiciones));
    document.dispatchEvent(new Event('edicionesUpdated'));
}

// --- GESTIÓN DE RAREZAS ---
const rarezasIniciales = [
    "Common", "Uncommon", "Rare", "Rare Holo", "Promo", "Ultra Rare", "Illustration Rare", 
    "Rare Secret", "Rainbow Rare", "Shiny Rare", "Double Rare", "Holo Rare V", "Rare Holo EX", 
    "Special Illustration Rare", "Rare Holo GX", "Rare Holo ex", "Holo Rare VMAX", 
    "Trainer Gallery Holo Rare", "Hyper Rare", "Rare Holo LV.X", "Trainer Gallery Holo Rare V", 
    "ACE SPEC Rare", "Rare Shiny GX", "Holo Rare VSTAR", "Trainer Gallery Ultra Rare", 
    "Rare BREAK", "Rare Prism Star", "Rare Prime", "Rare Holo Star", "LEGEND", "Rare Shining", 
    "Shiny Rare V or VMAX", "Radiant Rare", "Special Full Art", "Shiny Ultra Rare", 
    "Trainer Gallery Secret Rare", "Trainer Gallery Holo Rare V or VMAX", "Amazing Rare", 
    "Black White Rare", "Mega Hyper Rare"
];

let listaRarezas = JSON.parse(localStorage.getItem('pokemart_rarezas')) || rarezasIniciales;
listaRarezas.sort();

function guardarRarezasEnStorage() {
    listaRarezas.sort();
    localStorage.setItem('pokemart_rarezas', JSON.stringify(listaRarezas));
    document.dispatchEvent(new Event('rarezasUpdated'));
}

// --- FUNCIONES DE STORAGE PRINCIPAL ---
function guardarEnStorage() { 
    try {
        localStorage.setItem('pokemart_catalogo', JSON.stringify(catalogo)); 
    } catch(e) {
        console.error(e);
        if(typeof mostrarMensaje === 'function') mostrarMensaje("Error al guardar", "error");
    }
}

function guardarVentasEnStorage() {
    localStorage.setItem('pokemart_ventas', JSON.stringify(historialVentas));
}
