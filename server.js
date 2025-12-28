const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'properties.json');

const seedProperties = [
  {
    id: 'res-alto-do-vale',
    title: 'Residencial Alto do Vale',
    type: 'Casa',
    description:
      'Casa de alto padrão em condomínio fechado, com ampla área social integrada, suíte master com closet, acabamento em alto padrão e vista panorâmica.',
    totalArea: 450,
    builtArea: 320,
    bedrooms: 4,
    bathrooms: 5,
    garage: 3,
    location: 'Bairro Nobre, Cidade Exemplo - UF',
    price: 2450000,
    status: 'Venda',
    hectares: null,
    images: [
      'https://images.pexels.com/photos/1571458/pexels-photo-1571458.jpeg',
      'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg',
      'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg',
    ],
  },
  {
    id: 'apt-panorama-tower',
    title: 'Panorama Tower – Cobertura Duplex',
    type: 'Apartamento',
    description:
      'Cobertura duplex com vista skyline, piscina privativa, espaço gourmet, living com pé-direito duplo e acabamento contemporâneo.',
    totalArea: 280,
    builtArea: 280,
    bedrooms: 3,
    bathrooms: 4,
    garage: 3,
    location: 'Centro Financeiro, Cidade Exemplo - UF',
    price: 3100000,
    status: 'Venda',
    hectares: null,
    images: [
      'https://images.pexels.com/photos/439391/pexels-photo-439391.jpeg',
      'https://images.pexels.com/photos/2459/lights-doors-windows.jpg',
    ],
  },
  {
    id: 'sitio-bosque-sereno',
    title: 'Sítio Bosque Sereno',
    type: 'Sítio',
    description:
      'Sítio com área verde preservada, casa sede aconchegante, pomar formado, lago ornamental e estrutura para lazer em família.',
    totalArea: 15000,
    builtArea: 260,
    bedrooms: 4,
    bathrooms: 3,
    garage: 4,
    location: 'Zona Rural, Cidade Exemplo - UF',
    price: 890000,
    status: 'Venda',
    hectares: 1.5,
    images: [
      'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg',
      'https://images.pexels.com/photos/221540/pexels-photo-221540.jpeg',
    ],
  },
  {
    id: 'fazenda-rio-dourado',
    title: 'Fazenda Rio Dourado',
    type: 'Fazenda',
    description:
      'Fazenda produtiva com topografia favorável, área formada, recursos hídricos abundantes e sede funcional. Ideal para pecuária ou agricultura.',
    totalArea: 500000,
    builtArea: 600,
    bedrooms: 6,
    bathrooms: 5,
    garage: 6,
    location: 'Região Rural Estrategicamente Localizada - UF',
    price: 7800000,
    status: 'Venda',
    hectares: 50,
    images: [
      'https://images.pexels.com/photos/158827/farm-pigs-pig-rural-158827.jpeg',
      'https://images.pexels.com/photos/248880/pexels-photo-248880.jpeg',
    ],
  },
  {
    id: 'apt-jardins-lumine',
    title: 'Jardins Lumine – Apartamento Garden',
    type: 'Apartamento',
    description:
      'Apartamento garden com terraço privativo, área gourmet integrada, projeto luminotécnico e acabamento sofisticado.',
    totalArea: 160,
    builtArea: 120,
    bedrooms: 2,
    bathrooms: 3,
    garage: 2,
    location: 'Bairro Jardins, Cidade Exemplo - UF',
    price: 960000,
    status: 'Venda',
    hectares: null,
    images: [
      'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg',
    ],
  },
  {
    id: 'casa-vila-boutique',
    title: 'Casa Vila Boutique – Locação',
    type: 'Casa',
    description:
      'Casa contemporânea, mobiliada, ideal para executivos, com ambientes integrados, suíte master, escritório e jardim privativo.',
    totalArea: 260,
    builtArea: 210,
    bedrooms: 3,
    bathrooms: 4,
    garage: 3,
    location: 'Bairro Planejado, Cidade Exemplo - UF',
    price: 9200,
    status: 'Aluguel',
    hectares: null,
    images: [
      'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg',
    ],
  },
];

function generateId() {
  return `prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(seedProperties, null, 2), 'utf8');
  }
}

async function readProperties() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
}

async function writeProperties(list) {
  await fs.writeFile(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.get('/api/properties', async (req, res) => {
  const list = await readProperties();
  res.json(list);
});

app.get('/api/properties/:id', async (req, res) => {
  const list = await readProperties();
  const found = list.find((p) => p.id === req.params.id);
  if (!found) return res.status(404).json({ message: 'Imóvel não encontrado' });
  res.json(found);
});

app.post('/api/properties', async (req, res) => {
  const data = req.body || {};
  const list = await readProperties();
  const id = generateId();
  const property = { id, ...data };
  list.unshift(property);
  await writeProperties(list);
  res.status(201).json(property);
});

app.put('/api/properties/:id', async (req, res) => {
  const id = req.params.id;
  const data = req.body || {};
  const list = await readProperties();
  const index = list.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Imóvel não encontrado' });
  list[index] = { ...list[index], ...data };
  await writeProperties(list);
  res.json(list[index]);
});

app.delete('/api/properties/:id', async (req, res) => {
  const id = req.params.id;
  const list = await readProperties();
  const filtered = list.filter((p) => p.id !== id);
  await writeProperties(filtered);
  res.status(204).send();
});

app.use(express.static(__dirname));

ensureDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(`SILVAS IMOBILIÁRIA API rodando em http://localhost:${PORT}`);
    console.log('Site público:      /public-site/');
    console.log('Painel admin:      /admin-dashboard/');
  });
});
