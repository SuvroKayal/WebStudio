export const restaurantPages = [
  { id: 'home', name: 'Homepage', eyebrow: 'WELCOME TO THE TABLE', title: 'An evening worth remembering', description: 'Seasonal cooking, a thoughtful room, and the kind of welcome that makes the night feel like yours.', mode: 'home', photos: 3 },
  { id: 'menu', name: 'Menu Page', eyebrow: 'THE KITCHEN, RIGHT NOW', title: 'A menu shaped by the season', description: 'Small plates, generous mains and something sweet to finish. Made with care, served with ease.', mode: 'menu', photos: 3 },
  { id: 'about', name: 'About Us', eyebrow: 'OUR STORY', title: 'Good food brings us together', description: 'Meet the people, places and traditions behind every plate we send to your table.', mode: 'about', photos: 2 },
  { id: 'gallery', name: 'Food Gallery', eyebrow: 'A LOOK INSIDE', title: 'A little of what happens here', description: 'A collection of bright plates, good company and unhurried evenings at our restaurant.', mode: 'gallery', photos: 4 },
  { id: 'signature', name: 'Signature Dishes', eyebrow: 'HOUSE FAVORITES', title: 'The dishes you come back for', description: 'Our most-loved recipes, built around excellent ingredients and a little kitchen magic.', mode: 'signature', photos: 3 },
  { id: 'special', name: "Chef’s Special", eyebrow: 'A NOTE FROM THE CHEF', title: 'Something special tonight', description: 'A short-run kitchen favorite made with what is beautiful at the market this week.', mode: 'special', photos: 2 },
  { id: 'reservation', name: 'Reservation Page', eyebrow: 'SAVE YOUR SEAT', title: 'Make an evening of it', description: 'Choose a day, gather your people and we will have a table ready when you arrive.', mode: 'reservation', photos: 2 },
  { id: 'interior', name: 'Restaurant Interior', eyebrow: 'THE ROOM', title: 'Settle in. Stay a while.', description: 'A warm, considered space for long lunches, celebrations and the everyday.', mode: 'interior', photos: 3 },
  { id: 'reviews', name: 'Customer Reviews', eyebrow: 'KIND WORDS', title: 'Good company, good memories', description: 'A few notes from guests who have made our table part of their story.', mode: 'reviews', photos: 2 },
  { id: 'contact', name: 'Contact & Location', eyebrow: 'COME FIND US', title: 'Your table is waiting', description: 'Find us in the heart of the neighborhood. We would love to welcome you in.', mode: 'contact', photos: 2 },
]

const pageNames = {
  'fine-dining': ['Homepage', 'Tasting Menu', 'Our Philosophy', 'The Dining Room', "Chef’s Table", 'Beverage Pairing', 'Private Dining', 'The Aurelle Room', 'Guest Notes', 'Visit Aurelle'],
  bengali: ['Homepage', 'Bengali Thali', 'Our Heritage', 'From the Kitchen', 'Traditional Specials', 'Festival Menu', 'Family Dining', 'A Bengali Home', 'Guest Stories', 'Find Our Table'],
  'modern-indian': ['Homepage', 'Regional Menu', 'Our Kitchen', 'The Color of India', 'Signature Plates', 'Chef’s Edit', 'Book a Table', 'Inside Terra', 'What Guests Say', 'Visit Terra'],
  family: ['Homepage', 'Family Favorites', 'Our Story', 'Around the Table', 'Family Combos', 'Little Guests', 'Group Dining', 'A Welcoming Room', 'Kind Words', 'Find Us'],
  rooftop: ['Homepage', 'Evening Menu', 'Above the City', 'Golden Hour', 'Sunset Specials', 'The Bar', 'Rooftop Seating', 'The Skyline Room', 'Afterglow Reviews', 'Arrive at Altura'],
  italian: ['Homepage', 'Pasta & Pizza', 'La Nostra Storia', 'A Taste of Italy', 'Casa Favorites', 'Chef’s Recommendations', 'Reserve a Table', 'The Trattoria', 'Parole Gentili', 'Come Visit'],
  asian: ['Homepage', 'Asian Menu', 'Our Craft', 'At Nami House', 'House Signatures', 'Chef’s Selection', 'Book Your Table', 'The Dining Room', 'Guest Notes', 'Find Nami'],
  seafood: ['Homepage', 'Seafood Menu', 'From the Coast', 'Fresh Catch', 'Tide & Salt Signatures', 'Today’s Catch', 'Reserve by the Water', 'Coastal Dining', 'Guest Stories', 'Find the Shore'],
  rustic: ['Homepage', 'Seasonal Menu', 'Our Neighborhood', 'A Bistro in Season', 'Market Favorites', 'From the Farm', 'Save Your Table', 'The Juniper Room', 'Regulars’ Notes', 'Visit the Bistro'],
  contemporary: ['Homepage', 'Global Menu', 'Our Point of View', 'Around the World', 'Meridian Signatures', 'Kitchen Dispatch', 'Book Your Visit', 'The Meridian Room', 'Guest Impressions', 'Find Meridian'],
}

const pageTitles = {
  'fine-dining': ['An evening, beautifully served.', 'A tasting menu in ten quiet moments.', 'Hospitality, composed with care.', 'A closer look at the season.', 'The signatures of Aurelle.', 'A pairing without the wine.', 'An intimate table, entirely yours.', 'A room made for occasion.', 'Evenings remembered by our guests.', 'A considered welcome awaits.'],
  bengali: ['A little taste of home.', 'A Bengali thali, generously told.', 'Recipes carried through generations.', 'The hands behind the feast.', 'Old favorites, served with pride.', 'A festival at the family table.', 'Bring everyone home for dinner.', 'A room shaped by Bengal.', 'Stories shared over rice and fish.', 'Come hungry. Leave family.'],
  'modern-indian': ['India, on a new plate.', 'A map of India, one dish at a time.', 'A kitchen rooted in the present.', 'Many regions, one vivid table.', 'Familiar flavors, newly imagined.', 'The chef’s latest direction.', 'Make room for something new.', 'A modern Indian dining room.', 'Good taste travels quickly.', 'Find your way to Terra.'],
  family: ['There’s always room at our table.', 'Made for every kind of appetite.', 'Good food brings us together.', 'Gather a little longer.', 'The whole table, taken care of.', 'Small diners are very welcome.', 'Make a meal of being together.', 'Easy afternoons, warm evenings.', 'A neighborhood favorite for a reason.', 'We saved you a seat.'],
  rooftop: ['The city looks good from here.', 'Stay for one more.', 'A view worth sharing.', 'The hour before the lights come on.', 'A little magic after sundown.', 'Drinks and small plates above it all.', 'Your own corner of the skyline.', 'A room with the whole city outside.', 'One more evening to remember.', 'Meet us above the everyday.'],
  italian: ['A little more dolce vita.', 'Fresh pasta. Wood-fired pizza.', 'A table that feels like home.', 'The pleasure of eating well.', 'Our favorite things, made by hand.', 'A few words from the kitchen.', 'Make an evening of it.', 'Come in, stay awhile.', 'Grazie for sharing your table.', 'Ci vediamo at Casa Verde.'],
  asian: ['A world of flavor, one table.', 'Rolls, bowls and warming broths.', 'Care in every cut and fold.', 'A little tradition, a little surprise.', 'The Nami House signatures.', 'Tonight’s choice from the chef.', 'Good things are best shared.', 'The room is yours tonight.', 'A note from around the table.', 'Your next favorite is waiting.'],
  seafood: ['A taste of the coast.', 'Bright flavors, just-caught fish.', 'Good food follows the tide.', 'Fresh from the water today.', 'Simply prepared. Best shared.', 'The catch changes with the day.', 'Long lunches by the water.', 'Salt air and an open table.', 'A lovely day by the shore.', 'Follow the coast to our door.'],
  rustic: ['Pull up a chair.', 'A menu with the season.', 'A good evening starts here.', 'From our neighborhood, with care.', 'Market finds, simply lovely.', 'A little closer to the farm.', 'No hurry. Your table is ready.', 'Wood, warmth and good company.', 'The regulars know best.', 'Find us where the lights are warm.'],
  contemporary: ['Meet us somewhere delicious.', 'A menu without borders.', 'Different flavors. Shared moments.', 'A world of good taste.', 'Unexpected combinations, well met.', 'From the Meridian kitchen.', 'Choose your own kind of evening.', 'A new point of view at the table.', 'Every journey ends with dessert.', 'Find your place at Meridian.'],
}

export function getRestaurantPages(design) {
  const names = pageNames[design?.layout] || []
  const titles = pageTitles[design?.layout] || []
  return restaurantPages.map((page, index) => ({ ...page, name: names[index] || page.name, title: titles[index] || page.title }))
}
