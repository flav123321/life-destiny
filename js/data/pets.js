// price en euros ; lifespan en années.
export const PETS = [
  { id: 'chien', name: 'chien', emoji: '🐕', price: 300, lifespan: 14, names: ['Rex', 'Max', 'Rocky', 'Filou', 'Oscar', 'Bella', 'Lola', 'Nala', 'Ruby', 'Milo'] },
  { id: 'chat', name: 'chat', emoji: '🐈', price: 150, lifespan: 16, names: ['Minou', 'Tigrou', 'Félix', 'Simba', 'Luna', 'Caramel', 'Pixel', 'Mimi', 'Nougat'] },
  { id: 'lapin', name: 'lapin', emoji: '🐇', price: 60, lifespan: 9, names: ['Panpan', 'Caramel', 'Noisette', 'Flocon'] },
  { id: 'hamster', name: 'hamster', emoji: '🐹', price: 25, lifespan: 3, names: ['Grignotte', 'Biscuit', 'Peanut'] },
  { id: 'poisson', name: 'poisson rouge', emoji: '🐠', price: 10, lifespan: 6, names: ['Nemo', 'Bulle', 'Dory'] },
  { id: 'cheval', name: 'cheval', emoji: '🐎', price: 5000, lifespan: 28, names: ['Tornado', 'Éclair', 'Spirit', 'Jolly Jumper'] },
  { id: 'perroquet', name: 'perroquet', emoji: '🦜', price: 1500, lifespan: 50, exotic: true, names: ['Coco', 'Rio', 'Kiwi'] },
  { id: 'serpent', name: 'python', emoji: '🐍', price: 800, lifespan: 25, exotic: true, danger: 0.04, names: ['Kaa', 'Slither', 'Medusa'] },
  { id: 'singe', name: 'singe', emoji: '🐒', price: 8000, lifespan: 25, exotic: true, danger: 0.02, names: ['Abu', 'Bobo', 'César'] },
  { id: 'tigre', name: 'tigre', emoji: '🐅', price: 25000, lifespan: 18, exotic: true, danger: 0.08, names: ['Shere Khan', 'Rajah', 'Tora'] },
  { id: 'lion', name: 'lion', emoji: '🦁', price: 30000, lifespan: 15, exotic: true, danger: 0.08, names: ['Mufasa', 'Leo', 'Kovu'] },
  { id: 'loup', name: 'loup', emoji: '🐺', price: 6000, lifespan: 13, exotic: true, danger: 0.05, names: ['Akela', 'Fenrir', 'Ghost'] },
  { id: 'crocodile', name: 'crocodile', emoji: '🐊', price: 12000, lifespan: 60, exotic: true, danger: 0.1, names: ['Tic-Tac', 'Croco', 'Gator'] },
  { id: 'paon', name: 'paon', emoji: '🦚', price: 2000, lifespan: 20, exotic: true, names: ['Majesté', 'Iris'] },
];

export const petOf = (id) => PETS.find((p) => p.id === id);
