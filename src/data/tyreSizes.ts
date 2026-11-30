export interface CommonTyreSize {
  size: string; // e.g. "205/55 R16"
  width: string; // e.g. "205"
  aspectRatio: string; // e.g. "55"
  rim: string; // e.g. "16"
  vehicleType: 'Car' | 'SUV' | 'Bike' | 'Truck' | 'Other';
  popularVehicles?: string; // e.g. "Hyundai Creta, Kia Seltos"
}

export const STANDARD_WIDTHS = [
  '80',
  '90',
  '100',
  '110',
  '120',
  '130',
  '135',
  '140',
  '145',
  '150',
  '155',
  '165',
  '175',
  '185',
  '195',
  '205',
  '215',
  '225',
  '235',
  '245',
  '255',
  '265',
  '275',
  '285',
  '295',
  '305',
  '315',
];

export const STANDARD_ASPECT_RATIOS = [
  '30',
  '35',
  '40',
  '45',
  '50',
  '55',
  '60',
  '65',
  '70',
  '75',
  '80',
  '85',
  '90',
  '100',
];

export const STANDARD_RIMS = [
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
];

export const COMMON_TYRE_SIZES: CommonTyreSize[] = [
  // 12 & 13 inch - Entry / Small Cars
  { size: '145/80 R12', width: '145', aspectRatio: '80', rim: '12', vehicleType: 'Car', popularVehicles: 'Alto, Eeco, Omni' },
  { size: '155/80 R13', width: '155', aspectRatio: '80', rim: '13', vehicleType: 'Car', popularVehicles: 'WagonR, Santro, Estilo' },
  { size: '155/70 R13', width: '155', aspectRatio: '70', rim: '13', vehicleType: 'Car', popularVehicles: 'Hyundai Eon, Matiz' },
  { size: '165/70 R13', width: '165', aspectRatio: '70', rim: '13', vehicleType: 'Car', popularVehicles: 'Indica, Zen' },

  // 14 inch - Hatchbacks & Compact Sedans
  { size: '165/80 R14', width: '165', aspectRatio: '80', rim: '14', vehicleType: 'Car', popularVehicles: 'Swift, Dzire, Ritz' },
  { size: '175/65 R14', width: '175', aspectRatio: '65', rim: '14', vehicleType: 'Car', popularVehicles: 'Tata Tiago, Honda Amaze, Ford Figo' },
  { size: '175/70 R14', width: '175', aspectRatio: '70', rim: '14', vehicleType: 'Car', popularVehicles: 'Hyundai Verna, Polo, Micra' },
  { size: '185/65 R14', width: '185', aspectRatio: '65', rim: '14', vehicleType: 'Car', popularVehicles: 'Etios, Liva, Fiesta' },
  { size: '185/70 R14', width: '185', aspectRatio: '70', rim: '14', vehicleType: 'Car', popularVehicles: 'Swift, Dzire, Verito' },

  // 15 inch - Premium Hatchbacks & Compact SUVs
  { size: '185/65 R15', width: '185', aspectRatio: '65', rim: '15', vehicleType: 'Car', popularVehicles: 'Baleno, Swift, Glanza, Ertiga, i20' },
  { size: '195/60 R15', width: '195', aspectRatio: '60', rim: '15', vehicleType: 'Car', popularVehicles: 'Fiat Punto, Ford Fusion' },
  { size: '195/65 R15', width: '195', aspectRatio: '65', rim: '15', vehicleType: 'Car', popularVehicles: 'Honda City, Hyundai Verna, Ciaz' },
  { size: '205/65 R15', width: '205', aspectRatio: '65', rim: '15', vehicleType: 'Car', popularVehicles: 'Toyota Innova, Tavera' },

  // 16 inch - Mid-size SUVs & Sedans (Creta, Seltos, Kushaq, Taigun)
  { size: '205/55 R16', width: '205', aspectRatio: '55', rim: '16', vehicleType: 'Car', popularVehicles: 'Hyundai Creta, Kia Seltos, Octavia, Verna' },
  { size: '205/60 R16', width: '205', aspectRatio: '60', rim: '16', vehicleType: 'SUV', popularVehicles: 'Maruti S-Cross, Ecosport, SX4' },
  { size: '215/60 R16', width: '215', aspectRatio: '60', rim: '16', vehicleType: 'SUV', popularVehicles: 'Brezza, Urban Cruiser, Vitara' },
  { size: '215/65 R16', width: '215', aspectRatio: '65', rim: '16', vehicleType: 'SUV', popularVehicles: 'Renault Duster, Terrano, Kaptur' },
  { size: '195/55 R16', width: '195', aspectRatio: '55', rim: '16', vehicleType: 'Car', popularVehicles: 'Hyundai i20, Altroz, Baleno' },

  // 17 inch - Compact & Mid-size SUVs
  { size: '215/60 R17', width: '215', aspectRatio: '60', rim: '17', vehicleType: 'SUV', popularVehicles: 'Hyundai Creta, Kia Seltos, Alcazar, Grand Vitara, Hyryder' },
  { size: '215/55 R17', width: '215', aspectRatio: '55', rim: '17', vehicleType: 'Car', popularVehicles: 'Camry, Teana, Superb' },
  { size: '225/55 R17', width: '225', aspectRatio: '55', rim: '17', vehicleType: 'SUV', popularVehicles: 'BMW X1, Audi A6, Subaru' },
  { size: '235/65 R17', width: '235', aspectRatio: '65', rim: '17', vehicleType: 'SUV', popularVehicles: 'Mahindra XUV500, XUV700, Tata Safari, Harrier' },
  { size: '265/65 R17', width: '265', aspectRatio: '65', rim: '17', vehicleType: 'SUV', popularVehicles: 'Toyota Fortuner, Hilux, Endeavour, Pajero' },

  // 18 inch - Full-size SUVs & Luxury Cars
  { size: '235/60 R18', width: '235', aspectRatio: '60', rim: '18', vehicleType: 'SUV', popularVehicles: 'Mahindra XUV700, Harrier, Safari, Hyundai Tucson' },
  { size: '245/45 R18', width: '245', aspectRatio: '45', rim: '18', vehicleType: 'Car', popularVehicles: 'BMW 5 Series, Mercedes E-Class, Audi A6' },
  { size: '255/55 R18', width: '255', aspectRatio: '55', rim: '18', vehicleType: 'SUV', popularVehicles: 'Audi Q7, Porsche Cayenne, VW Touareg' },
  { size: '265/60 R18', width: '265', aspectRatio: '60', rim: '18', vehicleType: 'SUV', popularVehicles: 'Toyota Fortuner (4x4), Ford Endeavour' },
  { size: '255/65 R18', width: '255', aspectRatio: '65', rim: '18', vehicleType: 'SUV', popularVehicles: 'Mahindra Thar Roxx, Scorpio-N' },

  // 19 - 21 inch - Premium & Performance SUVs
  { size: '275/40 R20', width: '275', aspectRatio: '40', rim: '20', vehicleType: 'SUV', popularVehicles: 'BMW X5, Land Rover Range Rover' },
  { size: '275/50 R20', width: '275', aspectRatio: '50', rim: '20', vehicleType: 'SUV', popularVehicles: 'Mercedes GLS, GLE' },

  // Two-Wheelers / Motorcycles & Scooters
  { size: '90/100-10', width: '90', aspectRatio: '100', rim: '10', vehicleType: 'Bike', popularVehicles: 'Activa 6G, Jupiter, Access 125' },
  { size: '90/90-12', width: '90', aspectRatio: '90', rim: '12', vehicleType: 'Bike', popularVehicles: 'Activa 125, Jupiter 125, Ntorq (Front)' },
  { size: '100/90-19', width: '100', aspectRatio: '90', rim: '19', vehicleType: 'Bike', popularVehicles: 'Royal Enfield Classic 350, Bullet (Front)' },
  { size: '120/80-18', width: '120', aspectRatio: '80', rim: '18', vehicleType: 'Bike', popularVehicles: 'Royal Enfield Classic 350, Hunter (Rear)' },
  { size: '110/70 R17', width: '110', aspectRatio: '70', rim: '17', vehicleType: 'Bike', popularVehicles: 'KTM Duke, Yamaha R15 (Front)' },
  { size: '140/70 R17', width: '140', aspectRatio: '70', rim: '17', vehicleType: 'Bike', popularVehicles: 'Yamaha R15, FZ, Apache RR310 (Rear)' },
  { size: '150/60 R17', width: '150', aspectRatio: '60', rim: '17', vehicleType: 'Bike', popularVehicles: 'KTM Duke 200/390, Dominar 400 (Rear)' },
];

