// SAARI PHOTOS YAHAN SE CONTROL HOTI HAIN
// Photos client/public/images/ folder me hain: image1.jpg, image2.jpg ...
// Kaunsi number ki photo kahan dikhti hai: IMAGES_GUIDE.md
const img = (number) => `/images/image${number}.jpg`;

export const bannerPhoto = img(1);
export const loginPhoto = img(2);
export const coverPhoto = img(3);

export const categoryPhotos = {
  men: img(4),
  women: img(5),
  children: img(6),
};

export const categoryText = {
  men: "Haircuts, beard styling, grooming and skin care for men",
  women: "Hair styling, makeup, facials and spa for women",
  children: "Gentle haircuts and fun hairstyles for kids",
};
// jis service ki apni photo nahi hai, uske liye
const subCategoryPhotos = {
  "Hair care": img(29),
  "Beard care": img(42),
  "Body care": img(76),
  "Makeup": img(65),
  "Hair styling": img(63),
  "Kids haircut": img(58),
  "Kids hairstyle": img(59),
  "Facial": img(68),
  "Massage": img(75),
};

export function servicePhoto(service) {
  return service?.image || subCategoryPhotos[service?.category?.name] || "";
}
