export interface ProvinceData {
  name: string;
  cities: string[];
}

export interface CityOption {
  city: string;
  province: string;
}

export const ZAMBIA_PROVINCES: ProvinceData[] = [
  {
    name: 'Lusaka',
    cities: ['Lusaka', 'Chongwe', 'Kafue', 'Luangwa', 'Chilanga', 'Rufunsa'],
  },
  {
    name: 'Copperbelt',
    cities: [
      'Ndola',
      'Kitwe',
      'Chingola',
      'Mufulira',
      'Luanshya',
      'Kalulushi',
      'Chililabombwe',
      'Mpongwe',
      'Lufwanyama',
      'Masaiti',
    ],
  },
  {
    name: 'Central',
    cities: [
      'Kabwe',
      'Kapiri Mposhi',
      'Mkushi',
      'Serenje',
      'Mumbwa',
      'Chibombo',
      'Chisamba',
      'Luano',
      'Ngabwe',
      'Chitambo',
    ],
  },
  {
    name: 'Southern',
    cities: [
      'Livingstone',
      'Choma',
      'Mazabuka',
      'Monze',
      'Kalomo',
      'Kazungula',
      'Zimba',
      'Namwala',
      'Sinazongwe',
      'Gwembe',
      'Siavonga',
      'Pemba',
      'Chikankata',
      'Chirundu',
    ],
  },
  {
    name: 'Eastern',
    cities: [
      'Chipata',
      'Petauke',
      'Lundazi',
      'Katete',
      'Chadiza',
      'Nyimba',
      'Mambwe',
      'Vubwi',
      'Sinda',
      'Kasenengwa',
      'Chasefu',
      'Lumezi',
      'Lusangazi',
      'Chipangali',
    ],
  },
  {
    name: 'Northern',
    cities: [
      'Kasama',
      'Mbala',
      'Mpika',
      'Mungwi',
      'Luwingu',
      'Mporokoso',
      'Kaputa',
      'Nsenga',
      'Chilubi',
      'Lupososhi',
      'Lunte',
      'Senga Hill',
    ],
  },
  {
    name: 'Luapula',
    cities: [
      'Mansa',
      'Samfya',
      'Kawambwa',
      'Nchelenge',
      'Mwense',
      'Chiengi',
      'Chembe',
      'Milenge',
      'Mwansabombwe',
      'Chifunabuli',
      'Lunga',
    ],
  },
  {
    name: 'North-Western',
    cities: [
      'Solwezi',
      'Mwinilunga',
      'Zambezi',
      'Kabompo',
      'Kasempa',
      'Mufumbwe',
      'Chavuma',
      'Ikelenge',
      'Kalumbila',
      'Mushindamo',
      'Manyinga',
    ],
  },
  {
    name: 'Western',
    cities: [
      'Mongu',
      'Kaoma',
      'Sesheke',
      'Senanga',
      'Kalabo',
      'Lukulu',
      'Shangombo',
      'Nalolo',
      'Luampa',
      'Nkeyema',
      'Limulunga',
      'Mulobezi',
      'Mwandi',
      'Sioma',
      'Sikongo',
      'Mitete',
    ],
  },
  {
    name: 'Muchinga',
    cities: [
      'Chinsali',
      'Nakonde',
      'Isoka',
      'Mpika',
      'Mafinga',
      "Shiwang'andu",
      'Kanchibiya',
      'Lavushimanda',
    ],
  },
];

export const ALL_ZAMBIA_CITIES: CityOption[] = ZAMBIA_PROVINCES.flatMap((p) =>
  p.cities.map((city) => ({ city, province: p.name }))
);

export const DEFAULT_CITY_SELECTION: CityOption = {
  city: 'Lusaka',
  province: 'Lusaka',
};

export function getCitiesByProvince(provinceName: string): string[] {
  return ZAMBIA_PROVINCES.find((p) => p.name === provinceName)?.cities ?? [];
}

export function formatCityProvince(city: string, province: string): string {
  return `${city}, ${province}`;
}

export function findProvinceForCity(cityName: string): string {
  const lower = cityName.trim().toLowerCase();
  for (const province of ZAMBIA_PROVINCES) {
    if (province.cities.some((c) => c.toLowerCase() === lower)) {
      return province.name;
    }
  }
  return 'Lusaka';
}

export const POPULAR_CITIES: CityOption[] = [
  { city: 'Lusaka', province: 'Lusaka' },
  { city: 'Kitwe', province: 'Copperbelt' },
  { city: 'Ndola', province: 'Copperbelt' },
  { city: 'Livingstone', province: 'Southern' },
  { city: 'Chingola', province: 'Copperbelt' },
  { city: 'Kabwe', province: 'Central' },
  { city: 'Chipata', province: 'Eastern' },
  { city: 'Mongu', province: 'Western' },
  { city: 'Solwezi', province: 'North-Western' },
  { city: 'Kasama', province: 'Northern' },
  { city: 'Mansa', province: 'Luapula' },
  { city: 'Chinsali', province: 'Muchinga' },
];
