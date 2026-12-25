// Har number ki Unsplash photo. Link badalna ho to yahin badlo.
// pehli line = image1, dusri = image2 ...
const photos = [
  "1781450090585-1a511b7066d9", // image1
  "1600948836101-f9ffda59d250", // image2
  "1633681926022-84c23e8cb2d6", // image3
  "1607346256330-dee7af15f7c5", // image4
  "1631005436794-ccaa79de61ba", // image5
  "1503944583220-79d8926ad5e2", // image6
  "1781450090585-1a511b7066d9", // image7
  "1773904215697-e6c21fc27ac2", // image8
  "1605497788044-5a32c7078486", // image9
  "1580618672591-eb180b1a973f", // image10
  "1600948836101-f9ffda59d250", // image11
  "1595475884562-073c30d45670", // image12
  "1633681926022-84c23e8cb2d6", // image13
  "1503951914875-452162b0f3f1", // image14
  "1634449571010-02389ed0f9b0", // image15
  "1761839256791-6a93f89fb8b0", // image16
  "1773904215697-e6c21fc27ac2", // image17
  "1560869713-7d0a29430803", // image18
  "1600948836101-f9ffda59d250", // image19
  "1522335789203-aabd1fc54bc9", // image20
  "1570172619644-dfd03ed5d881", // image21
  "1774660810725-fb04e002003d", // image22
  "1544161515-4ab6ce6db874", // image23
  "1540555700478-4be289fbecef", // image24
  "1633681926022-84c23e8cb2d6", // image25
  "1540555700478-4be289fbecef", // image26
  "1544161515-4ab6ce6db874", // image27
  "1770838447151-05a876cdee3d", // image28
  "1634449571010-02389ed0f9b0", // image29
  "1570172619644-dfd03ed5d881", // image30
  "1557862921-37829c790f19", // image31
  "1605497788044-5a32c7078486", // image32
  "1621605815971-fbc98d665033", // image33
  "1503951914875-452162b0f3f1", // image34
  "1560869713-7d0a29430803", // image35
  "1570172619644-dfd03ed5d881", // image36
  "1540555700478-4be289fbecef", // image37
  "1605497788044-5a32c7078486", // image38
  "1764546373114-2d7a87221733", // image39
  "1621605815971-fbc98d665033", // image40
  "1599351431202-1e0f0137899a", // image41
  "1621605815971-fbc98d665033", // image42
  "1479936343636-73cdc5aae0c3", // image43
  "1544161515-4ab6ce6db874", // image44
  "1616002851413-ebcc9611139d", // image45
  "1503951914875-452162b0f3f1", // image46
  "1605497788044-5a32c7078486", // image47
  "1503951914875-452162b0f3f1", // image48
  "1599351431202-1e0f0137899a", // image49
  "1761839256791-6a93f89fb8b0", // image50
  "1729157661483-ed21901ed892", // image51
  "1621605815971-fbc98d665033", // image52
  "1599351431202-1e0f0137899a", // image53
  "1503951914875-452162b0f3f1", // image54
  "1544161515-4ab6ce6db874", // image55
  "1607081692251-d689f1b9af84", // image56
  "1704243448244-e49c48ade9b4", // image57
  "1704243448244-e49c48ade9b4", // image58
  "1706306611201-305dba63850e", // image59
  "1771591101823-aef2abeadff5", // image60
  "1487412947147-5cebf100ffc2", // image61
  "1774660810725-fb04e002003d", // image62
  "1774660810725-fb04e002003d", // image63
  "1487412947147-5cebf100ffc2", // image64
  "1522335789203-aabd1fc54bc9", // image65
  "1628477116196-48afe0d209e0", // image66
  "1570172619644-dfd03ed5d881", // image67
  "1570172619644-dfd03ed5d881", // image68
  "1580618672591-eb180b1a973f", // image69
  "1618245472177-2a74ad3b994a", // image70
  "1621452773781-0f992fd1f5cb", // image71
  "1761839256840-7780a45b85dc", // image72
  "1607189200597-4d0923ef98c6", // image73
  "1544161515-4ab6ce6db874", // image74
  "1544161515-4ab6ce6db874", // image75
  "1540555700478-4be289fbecef", // image76
];

const square = [4, 5, 6, 28, 31, 39, 43, 45, 51, 56, 60, 66, 70, 73]; // categories aur stylists

export const total = photos.length;

export function onlineUrl(number) {
  const size = number <= 3 ? "w=1600&h=900" : square.includes(number) ? "w=800&h=800" : "w=900&h=600";
  return `https://images.unsplash.com/photo-${photos[number - 1]}?fm=jpg&fit=crop&crop=faces,center&q=70&${size}`;
}

// "/images/image7.jpg" folder me na ho to usi number ka online link
export function backupFor(src) {
  const match = /^\/images\/image(\d+)\.jpg$/.exec(src || "");
  return match && photos[match[1] - 1] ? onlineUrl(Number(match[1])) : "";
}
