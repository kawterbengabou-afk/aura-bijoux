// Complete list of all 58 Algerian Wilayas with realistic delivery pricing (DZD)
// Home Delivery (domicile) vs Stop Desk (bureau de retrait)
export const ALGERIAN_WILAYAS = [
  { code: '01', name: 'Adrar', homePrice: 1200, stopDeskPrice: 800 },
  { code: '02', name: 'Chlef', homePrice: 700, stopDeskPrice: 450 },
  { code: '03', name: 'Laghouat', homePrice: 900, stopDeskPrice: 550 },
  { code: '04', name: 'Oum El Bouaghi', homePrice: 800, stopDeskPrice: 500 },
  { code: '05', name: 'Batna', homePrice: 800, stopDeskPrice: 500 },
  { code: '06', name: 'Béjaïa', homePrice: 650, stopDeskPrice: 400 },
  { code: '07', name: 'Biskra', homePrice: 850, stopDeskPrice: 500 },
  { code: '08', name: 'Béchar', homePrice: 1100, stopDeskPrice: 700 },
  { code: '09', name: 'Blida', homePrice: 500, stopDeskPrice: 350 },
  { code: '10', name: 'Bouira', homePrice: 650, stopDeskPrice: 400 },
  { code: '11', name: 'Tamanrasset', homePrice: 1500, stopDeskPrice: 1000 },
  { code: '12', name: 'Tébessa', homePrice: 850, stopDeskPrice: 500 },
  { code: '13', name: 'Tlemcen', homePrice: 800, stopDeskPrice: 500 },
  { code: '14', name: 'Tiaret', homePrice: 800, stopDeskPrice: 500 },
  { code: '15', name: 'Tizi Ouzou', homePrice: 600, stopDeskPrice: 400 },
  { code: '16', name: 'Alger', homePrice: 400, stopDeskPrice: 250 },
  { code: '17', name: 'Djelfa', homePrice: 850, stopDeskPrice: 500 },
  { code: '18', name: 'Jijel', homePrice: 750, stopDeskPrice: 450 },
  { code: '19', name: 'Sétif', homePrice: 700, stopDeskPrice: 450 },
  { code: '20', name: 'Saïda', homePrice: 850, stopDeskPrice: 500 },
  { code: '21', name: 'Skikda', homePrice: 750, stopDeskPrice: 450 },
  { code: '22', name: 'Sidi Bel Abbès', homePrice: 800, stopDeskPrice: 500 },
  { code: '23', name: 'Annaba', homePrice: 750, stopDeskPrice: 450 },
  { code: '24', name: 'Guelma', homePrice: 800, stopDeskPrice: 500 },
  { code: '25', name: 'Constantine', homePrice: 700, stopDeskPrice: 450 },
  { code: '26', name: 'Médéa', homePrice: 600, stopDeskPrice: 400 },
  { code: '27', name: 'Mostaganem', homePrice: 750, stopDeskPrice: 450 },
  { code: '28', name: "M'Sila", homePrice: 800, stopDeskPrice: 500 },
  { code: '29', name: 'Mascara', homePrice: 800, stopDeskPrice: 500 },
  { code: '30', name: 'Ouargla', homePrice: 950, stopDeskPrice: 600 },
  { code: '31', name: 'Oran', homePrice: 700, stopDeskPrice: 450 },
  { code: '32', name: 'El Bayadh', homePrice: 1000, stopDeskPrice: 650 },
  { code: '33', name: 'Illizi', homePrice: 1600, stopDeskPrice: 1100 },
  { code: '34', name: 'Bordj Bou Arréridj', homePrice: 700, stopDeskPrice: 450 },
  { code: '35', name: 'Boumerdès', homePrice: 500, stopDeskPrice: 350 },
  { code: '36', name: 'El Tarf', homePrice: 800, stopDeskPrice: 500 },
  { code: '37', name: 'Tindouf', homePrice: 1500, stopDeskPrice: 1000 },
  { code: '38', name: 'Tissemsilt', homePrice: 800, stopDeskPrice: 500 },
  { code: '39', name: 'El Oued', homePrice: 950, stopDeskPrice: 600 },
  { code: '40', name: 'Khenchela', homePrice: 850, stopDeskPrice: 500 },
  { code: '41', name: 'Souk Ahras', homePrice: 850, stopDeskPrice: 500 },
  { code: '42', name: 'Tipaza', homePrice: 500, stopDeskPrice: 350 },
  { code: '43', name: 'Mila', homePrice: 750, stopDeskPrice: 450 },
  { code: '44', name: 'Aïn Defla', homePrice: 650, stopDeskPrice: 400 },
  { code: '45', name: 'Naâma', homePrice: 1000, stopDeskPrice: 650 },
  { code: '46', name: 'Aïn Témouchent', homePrice: 800, stopDeskPrice: 500 },
  { code: '47', name: 'Ghardaïa', homePrice: 950, stopDeskPrice: 600 },
  { code: '48', name: 'Relizane', homePrice: 750, stopDeskPrice: 450 },
  { code: '49', name: 'Timimoun', homePrice: 1200, stopDeskPrice: 800 },
  { code: '50', name: 'Bordj Badji Mokhtar', homePrice: 1600, stopDeskPrice: 1100 },
  { code: '51', name: 'Ouled Djellal', homePrice: 900, stopDeskPrice: 550 },
  { code: '52', name: 'Béni Abbès', homePrice: 1200, stopDeskPrice: 800 },
  { code: '53', name: 'In Salah', homePrice: 1400, stopDeskPrice: 900 },
  { code: '54', name: 'In Guezzam', homePrice: 1600, stopDeskPrice: 1100 },
  { code: '55', name: 'Touggourt', homePrice: 950, stopDeskPrice: 600 },
  { code: '56', name: 'Djanet', homePrice: 1600, stopDeskPrice: 1100 },
  { code: '57', name: "El M'Ghair", homePrice: 950, stopDeskPrice: 600 },
  { code: '58', name: 'El Meniaa', homePrice: 1100, stopDeskPrice: 700 },
];

export function getWilayaByValue(value) {
  if (!value) return null;
  return (
    ALGERIAN_WILAYAS.find(
      (w) =>
        w.code === value ||
        w.name.toLowerCase() === String(value).toLowerCase() ||
        `${w.code} - ${w.name}` === value
    ) || null
  );
}

export function getDeliveryPrice(wilayaValue, deliveryType = 'domicile') {
  const wilaya = getWilayaByValue(wilayaValue);
  if (!wilaya) return 0;
  return deliveryType === 'stop_desk' ? wilaya.stopDeskPrice : wilaya.homePrice;
}
