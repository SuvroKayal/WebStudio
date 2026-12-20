// Section photography is kept separate from the editorial copy so each full site
// can use a deliberate, non-repeating set of food and atmosphere images.
const extraPhotos = {
  'fine-dining': ['photo-1517248135467-4c7edcad34c4','photo-1515003197210-e0cd7184f8b5','photo-1544025162-d76694265947','photo-1559339352-11d035aa65de','photo-1552566626-52f8b828add9','photo-1547592180-85f173990554','photo-1544148103-0773bf10d330','photo-1504674900247-0877df9cc836','photo-1414235077428-338989a2e8c0'],
  bengali: ['photo-1528605248644-14dd04022da1','photo-1565557623262-b51c2513a641','photo-1585937421612-70a008356fbe','photo-1603894584373-5ac82b2ae398','photo-1626777552726-4a6b54c97e46','photo-1546833999-b9f581a1996d','photo-1517248135467-4c7edcad34c4','photo-1547592180-85f173990554','photo-1498837167922-ddd27525d352'],
  'modern-indian': ['photo-1504754524776-8f4f37790ca0','photo-1490645935967-10de6ba17061','photo-1543353071-873f17a7a088','photo-1505576399274-565b52d4ac71','photo-1540189549336-e6e99c3679fe','photo-1512621776951-a57141f2eefd','photo-1517248135467-4c7edcad34c4','photo-1504674900247-0877df9cc836','photo-1547592180-85f173990554'],
  family: ['photo-1476224203421-9ac39bcb3327','photo-1498837167922-ddd27525d352','photo-1546069901-ba9599a7e63c','photo-1498654896293-37aacf113fd9','photo-1559925393-8be0ec4767c8','photo-1525610553991-2bede1a236e2','photo-1517248135467-4c7edcad34c4','photo-1547592180-85f173990554','photo-1504674900247-0877df9cc836'],
  rooftop: ['photo-1555396273-367ea4eb4db5','photo-1559329007-40df8a9345d8','photo-1550966871-3ed3cdb5ed0c','photo-1521017432531-fbd92d768814','photo-1554118811-1e0d58224f24','photo-1517248135467-4c7edcad34c4','photo-1544148103-0773bf10d330','photo-1504674900247-0877df9cc836','photo-1552566626-52f8b828add9'],
  italian: ['photo-1473093295043-cdd812d0e601','photo-1513104890138-7c749659a591','photo-1574071318508-1cdbab80d002','photo-1571997478779-2adcbbe9ab2f','photo-1571407970349-bc81e7e96d47','photo-1565299585323-38d6b0865b47','photo-1517248135467-4c7edcad34c4','photo-1504674900247-0877df9cc836','photo-1547592180-85f173990554'],
  asian: ['photo-1579871494447-9811cf80d66c','photo-1553621042-f6e147245754','photo-1579584425555-c3ce17fd4351','photo-1569718212165-3a8278d5f624','photo-1552611052-33e04de081de','photo-1563245372-f21724e3856d','photo-1517248135467-4c7edcad34c4','photo-1504674900247-0877df9cc836','photo-1547592180-85f173990554'],
  seafood: ['photo-1534080564581-6be757c0db68','photo-1519708227418-c8fd9a32b7a2','photo-1559737558-2f5a35f4523b','photo-1604908176997-125f25cc6f3d','photo-1510130387422-82bed34b37e9','photo-1559847844-5315695dadae','photo-1517248135467-4c7edcad34c4','photo-1504674900247-0877df9cc836','photo-1544148103-0773bf10d330'],
  rustic: ['photo-1514933651103-005eec06c04b','photo-1537047902294-62a40c20a6ae','photo-1547592180-85f173990554','photo-1525351484163-7529414344d8','photo-1529042410759-befb1204b468','photo-1533777857889-4be7c70b33f7','photo-1517248135467-4c7edcad34c4','photo-1547592180-85f173990554','photo-1504674900247-0877df9cc836'],
  contemporary: ['photo-1565299624946-b28f40a0ae38','photo-1544148103-0773bf10d330','photo-1506354666786-959d6d497f1a','photo-1541544741938-0af808871cc0','photo-1507914372368-b2b085b925a1','photo-1579027989536-b7b1f875659b','photo-1517248135467-4c7edcad34c4','photo-1504674900247-0877df9cc836','photo-1547592180-85f173990554'],
}

const reliableFoodSet = ['photo-1498837167922-ddd27525d352','photo-1547592180-85f173990554','photo-1540189549336-e6e99c3679fe','photo-1504674900247-0877df9cc836','photo-1512621776951-a57141f2eefd','photo-1490645935967-10de6ba17061','photo-1546069901-ba9599a7e63c','photo-1504754524776-8f4f37790ca0','photo-1515003197210-e0cd7184f8b5','photo-1544025162-d76694265947','photo-1559339352-11d035aa65de','photo-1552566626-52f8b828add9','photo-1517248135467-4c7edcad34c4','photo-1555396273-367ea4eb4db5','photo-1521017432531-fbd92d768814','photo-1533777857889-4be7c70b33f7','photo-1514933651103-005eec06c04b','photo-1529042410759-befb1204b468','photo-1565299624946-b28f40a0ae38','photo-1544148103-0773bf10d330']
const moreFoodAndRoomPhotos = ['photo-1559339352-11d035aa65de','photo-1552566626-52f8b828add9','photo-1528605248644-14dd04022da1','photo-1498654896293-37aacf113fd9','photo-1565557623262-b51c2513a641','photo-1585937421612-70a008356fbe','photo-1603894584373-5ac82b2ae398','photo-1519708227418-c8fd9a32b7a2','photo-1559737558-2f5a35f4523b','photo-1553621042-f6e147245754','photo-1579584425555-c3ce17fd4351','photo-1569718212165-3a8278d5f624','photo-1473093295043-cdd812d0e601','photo-1513104890138-7c749659a591','photo-1574071318508-1cdbab80d002','photo-1565299585323-38d6b0865b47','photo-1554118811-1e0d58224f24','photo-1510130387422-82bed34b37e9','photo-1514933651103-005eec06c04b','photo-1537047902294-62a40c20a6ae']

const sectionNames = ['hero', 'about', 'signature', 'menu', 'special', 'interior', 'gallery', 'visit']

export function getRestaurantPhotos(design) {
  const ids = getRestaurantPhotoPool(design).slice(0, 18)
  const sections = [ids.slice(0, 3), ids.slice(3, 5), ids.slice(5, 8), ids.slice(8, 12), ids.slice(12, 13), ids.slice(13, 15), ids.slice(15, 18), ids.slice(15, 17)]
  return Object.fromEntries(sectionNames.map((section, index) => [section, sections[index]]))
}

export function getRestaurantPhotoPool(design) {
  const existing = Object.values(design.pages).flatMap(page => page.images)
  return [...new Set([...existing, ...(extraPhotos[design.layout] || []), ...reliableFoodSet, ...moreFoodAndRoomPhotos])].slice(0, 28)
}

export function getRestaurantPagePhotos(design, pageIndex, count = 3) {
  const pool = getRestaurantPhotoPool(design)
  const offsets = [0, 3, 6, 8, 12, 15, 17, 19, 22, 24]
  const start = offsets[pageIndex] || 0
  return Array.from({ length: count }, (_, i) => pool[start + i] || pool[i])
}

export const restaurantSectionOrder = {
  'fine-dining': ['hero','signature','about','special','menu','interior','gallery','reviews','visit'],
  bengali: ['hero','about','menu','signature','special','gallery','interior','reviews','visit'],
  'modern-indian': ['hero','signature','about','menu','gallery','special','reviews','interior','visit'],
  family: ['hero','about','signature','special','menu','interior','reviews','gallery','visit'],
  rooftop: ['hero','special','signature','interior','menu','about','gallery','reviews','visit'],
  italian: ['hero','about','signature','menu','special','gallery','interior','reviews','visit'],
  asian: ['hero','signature','menu','special','about','gallery','interior','reviews','visit'],
  seafood: ['hero','about','signature','special','menu','gallery','interior','reviews','visit'],
  rustic: ['hero','about','menu','signature','interior','special','reviews','gallery','visit'],
  contemporary: ['hero','signature','about','menu','special','gallery','interior','reviews','visit'],
}
