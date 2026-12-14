// Clear face plate with polished edges, separate from the diffuser behind it.
export function createDevicePlateMaterial(THREE, thickness) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.09,
    transmission: 1,
    thickness,
    ior: 1.49,
    envMapIntensity: 0.9,
  });
}

// Milk-white diffuser with a brighter center and a soft falloff near the frame.
export function createDeviceWindowMaterial(THREE) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const center = size / 2;
  const glow = context.createRadialGradient(center, center, 0, center, center, Math.hypot(center, center));
  glow.addColorStop(0, '#fffefa');
  glow.addColorStop(0.34, '#fcf9f1');
  glow.addColorStop(0.67, '#f2ece1');
  glow.addColorStop(1, '#ddd4c4');
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshBasicMaterial({map, toneMapped: false});
}

export const DEVICE_DISC_OPTIONS = [
  {id: 'black', label: 'Чёрный диск'},
  {id: 'sweet', label: 'Розово-оранжевая пластинка Sweet Sounds', url: 'tex/discs/sweet.webp'},
  {id: 'pocket', label: 'Пластинка с матовым карманом', url: 'tex/discs/pocket.webp'},
  {id: 'kv-pocket', label: 'Диск KV с леденцом и матовым карманом', url: 'tex/discs/kv-pocket.webp'},
  {id: 'kv', label: 'Золотой диск с тёмной серединой', url: 'tex/discs/kv.webp'},
  {id: 'reflective', label: 'Переливающийся CD', url: 'tex/discs/reflective.webp'},
  {id: 'wreath', label: 'Диск с венком из ёлок и нот', url: 'tex/discs/wreath.webp'},
  {id: 'a-new-year-starts-tonight', label: 'A New Year Starts Tonight', url: 'tex/discs/a-new-year-starts-tonight.webp?v=1412'},
  {id: 'dark-vinyl', label: 'Тёмный винил с жёлтой этикеткой', url: 'tex/discs/dark-vinyl.webp?v=8'},
  {id: 'money-meditation', label: 'Денежная медитация', url: 'tex/discs/money-meditation.webp'},
  {id: 'thank-you', label: 'Спасибо, что были рядом', url: 'tex/discs/thank-you.webp?v=2'},
  {id: 'green-label', label: 'Тёмный винил с зелёной этикеткой и трубами', url: 'tex/discs/green-label.webp'},
  {id: 'gift-box', label: 'Диск с коробкой и игрушками', url: 'tex/discs/gift-box.webp?v=3'},
  {id: 'gift-box-v2', label: 'Диск с коробкой и игрушками · версия 2', url: 'tex/discs/gift-box-v2.webp'},
];

export const DEFAULT_DEVICE_DISC = 'gift-box';

export function createDeviceCenterDisc(THREE, initialDesign = DEFAULT_DEVICE_DISC) {
  const geometry = new THREE.CylinderGeometry(25.5, 25.5, 0.7, 80);
  geometry.rotateY(Math.PI / 2);
  const material = new THREE.MeshStandardMaterial({color: 0x171719, roughness: 0.55});
  const faceMaterial = new THREE.MeshBasicMaterial({toneMapped: false});
  const discMaterials = [material, material, material];
  const disc = new THREE.Mesh(geometry, discMaterials);
  disc.receiveShadow = true;

  const loader = new THREE.TextureLoader();
  const textures = new Map();
  let selection = 0;
  async function selectDesign(id) {
    const request = ++selection;
    const option = DEVICE_DISC_OPTIONS.find(design => design.id === id);
    if (!option) return false;
    if (!option.url) {
      discMaterials[1] = material;
      return true;
    }

    if (!textures.has(id)) {
      const loading = loader.loadAsync(option.url).then(texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        return texture;
      }).catch(() => {
        textures.delete(id);
        return null;
      });
      textures.set(id, loading);
    }
    const texture = await textures.get(id);
    if (!texture || request !== selection) return false;

    faceMaterial.map = texture;
    faceMaterial.needsUpdate = true;
    discMaterials[1] = faceMaterial;
    return true;
  }

  const ready = selectDesign(initialDesign);
  return {disc, faceMaterial, selectDesign, ready};
}
