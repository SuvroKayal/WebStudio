// Destination Experience Data for all 10 Hotel & Resort websites.
// Uses real Indian destination regions & well-known landmark names paired with
// clearly labeled illustrative map positions and approximate sample distances.
// All image IDs are drawn strictly from our live-verified HTTP 200 OK pool.

export const hotelDestinations = {
  'luxury-hotel': {
    terrain: 'city',
    viewpointsTitle: 'City Skyline Viewpoints',
    attractionsTitle: 'Nearby Cultural Landmarks',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-lh-1', name: 'Marine Drive Promenade', category: 'Skyline View', bestTime: '6:15 PM Sunset', image: 'photo-1582719478250-c89cae4dc85b', desc: 'Sweeping Art Deco bay curve lighting up into the Queen’s Necklace at dusk.' },
      { id: 'vp-lh-2', name: 'Harbor Yacht Deck', category: 'Seafront View', bestTime: '5:45 PM Golden Hour', image: 'photo-1566073771259-6a8506099945', desc: 'Uninterrupted dusk silhouette across South Mumbai’s historic waterfront.' },
      { id: 'vp-lh-3', name: 'Penthouse Terrace Panorama', category: 'Rooftop View', bestTime: '7:30 PM Evening', image: 'photo-1542314831-068cd1dbfeeb', desc: 'Elevated city skyline vista reserved exclusively for staying guests.' },
    ],
    attractions: [
      { id: 'at-lh-1', name: 'Gateway of India', category: 'Heritage Landmark', distance: '~1.4 km (approx.)', travel: 'Short drive', x: 74, y: 66, image: 'photo-1524492412937-b28074a5d7da', desc: 'Iconic basalt harbor arch overlooking the Arabian Sea ferry jetty.' },
      { id: 'at-lh-2', name: 'Kala Ghoda Art District', category: 'Cultural Hub', distance: '~1.8 km (approx.)', travel: 'Walking / cab', x: 38, y: 38, image: 'photo-1551882547-ff40c63fe5fa', desc: 'Historic galleries, independent design studios, cafés, and restored facades.' },
      { id: 'at-lh-3', name: 'Marine Drive Baywalk', category: 'Promenade', distance: '~0.6 km (approx.)', travel: 'Easy stroll', x: 24, y: 62, image: 'photo-1510414842594-a61c69b5ae57', desc: 'Breezy seaside boulevard famous for evening walks and sunset skies.' },
      { id: 'at-lh-4', name: 'Chhatrapati Shivaji Terminus', category: 'Architecture', distance: '~2.9 km (approx.)', travel: 'City cab', x: 64, y: 24, image: 'photo-1587474260584-136574528ed5', desc: 'UNESCO-listed Victorian Gothic landmark crowned with sculpted stone domes.' },
    ],
  },
  'beach-resort': {
    terrain: 'coastal',
    viewpointsTitle: 'Coastal Sunset & Lighthouse Views',
    attractionsTitle: 'Nearby Beaches & Coastal Spots',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-br-1', name: 'Cavelossim Sunset Cove', category: 'Sunset Point', bestTime: '6:10 PM', image: 'photo-1510414842594-a61c69b5ae57', desc: 'Quiet west-facing white sand horizon meeting calm twilight tides.' },
      { id: 'vp-br-2', name: 'Betul Lighthouse Bluff', category: 'Lighthouse View', bestTime: '5:30 PM', image: 'photo-1506929562872-bb421503ef21', desc: 'Cliffside beacon surveying the mouth of the Sal River and Arabian Sea.' },
      { id: 'vp-br-3', name: 'Cabo de Rama Cliff Point', category: 'Panoramic View', bestTime: '4:45 PM', image: 'photo-1507525428034-b723cf961d3e', desc: 'Dramatic coastal promontory framing endless turquoise bays below.' },
    ],
    attractions: [
      { id: 'at-br-1', name: 'Cavelossim Beach', category: 'Beaches', distance: 'Direct access', travel: 'Steps from villa', x: 30, y: 58, image: 'photo-1519046904884-53103b34b206', desc: 'Soft white sand shoreline ideal for morning swims and tide walks.' },
      { id: 'at-br-2', name: 'Betul Lighthouse Point', category: 'Viewpoints', distance: '~7 km (approx.)', travel: 'Coastal drive', x: 66, y: 74, image: 'photo-1544551763-46a013bb70d5', desc: 'Peaceful fishing village harbor crowned by panoramic headland views.' },
      { id: 'at-br-3', name: 'Cabo de Rama Fort', category: 'Heritage Sites', distance: '~18 km (approx.)', travel: 'Scenic drive', x: 76, y: 30, image: 'photo-1599661046289-e31897846e41', desc: 'Historic cliff fort surrounded by sweeping sea views and palms.' },
      { id: 'at-br-4', name: 'Mobor River Spit', category: 'Local Experiences', distance: '~3.5 km (approx.)', travel: 'Boat / kayak', x: 24, y: 26, image: 'photo-1520250497591-112f2f40a3f4', desc: 'Calm estuary where river meets ocean — great for sunset spotting.' },
    ],
  },
  'mountain-resort': {
    terrain: 'mountain',
    viewpointsTitle: 'Sunrise & Valley Viewpoints',
    attractionsTitle: 'Nearby Peaks, Lakes & Waterfalls',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-mr-1', name: 'Pinecrest Sunrise Ridge', category: 'Sunrise Point', bestTime: '6:00 AM', image: 'photo-1464822759023-fed622ff2c3b', desc: 'First golden light illuminating snow-dusted peaks across the valley.' },
      { id: 'vp-mr-2', name: 'Deodar Mist Overlook', category: 'Valley View', bestTime: '7:30 AM', image: 'photo-1470071459604-3b5ec3a7fe05', desc: 'Drifting cloud layers threading calmly between tall cedar slopes.' },
      { id: 'vp-mr-3', name: 'Highland Twilight Deck', category: 'Sunset Point', bestTime: '6:00 PM', image: 'photo-1501785888041-af3ef285b470', desc: 'Amber ridge glow reflecting across distant alpine streams.' },
    ],
    attractions: [
      { id: 'at-mr-1', name: 'Solang Valley', category: 'Adventure Locations', distance: '~14 km (approx.)', travel: 'Mountain road', x: 74, y: 28, image: 'photo-1464822759023-fed622ff2c3b', desc: 'Open alpine meadow popular for paragliding, cable cars, and snow play.' },
      { id: 'at-mr-2', name: 'Jogini Waterfall Trail', category: 'Waterfalls', distance: '~6 km (approx.)', travel: 'Guided hike', x: 26, y: 30, image: 'photo-1506744038136-46273834b3fb', desc: 'Refreshing pinewood forest trek leading to cascading glacier waters.' },
      { id: 'at-mr-3', name: 'Hadimba Cedar Temple', category: 'Temples', distance: '~4.5 km (approx.)', travel: 'Short drive', x: 64, y: 68, image: 'photo-1510798831971-661eb04b3739', desc: 'Historic pagoda-style wooden shrine tucked among towering deodars.' },
      { id: 'at-mr-4', name: 'Old Manali Riverside', category: 'Markets', distance: '~4 km (approx.)', travel: 'Walk / cab', x: 28, y: 70, image: 'photo-1542718610-a1d656d1884c', desc: 'Charming hill cafes, wooden bridges, and artisan woolen markets.' },
    ],
  },
  'boutique-hotel': {
    terrain: 'heritage',
    viewpointsTitle: 'Rooftop & Architectural Views',
    attractionsTitle: 'Nearby Heritage & Craft Lanes',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-bh-1', name: 'Nahargarh Sunset Ridge', category: 'Sunset Point', bestTime: '5:50 PM', image: 'photo-1599661046289-e31897846e41', desc: 'Elevated fort wall sweeping across the glowing Pink City skyline.' },
      { id: 'vp-bh-2', name: 'Kala Courtyard Terrace', category: 'Architectural View', bestTime: '8:00 AM', image: 'photo-1596394516093-501ba68a0ba6', desc: 'Calm morning coffee overlooking lime-plaster arches and bougainvillea.' },
      { id: 'vp-bh-3', name: 'Hawa Mahal Street View', category: 'Landmark View', bestTime: '7:30 AM', image: 'photo-1587474260584-136574528ed5', desc: 'Soft morning light washing across 953 carved sandstone lattice windows.' },
    ],
    attractions: [
      { id: 'at-bh-1', name: 'Hawa Mahal', category: 'Heritage Sites', distance: '~4.5 km (approx.)', travel: 'City cab', x: 68, y: 34, image: 'photo-1587474260584-136574528ed5', desc: 'Iconic honeycomb palace facade at the heart of Jaipur’s old bazaar.' },
      { id: 'at-bh-2', name: 'Johari Bazaar', category: 'Markets', distance: '~4.8 km (approx.)', travel: 'Guided walk', x: 74, y: 66, image: 'photo-1591088398332-8a7791972843', desc: 'Bustling lanes famed for block-print textiles, gems, and brassware.' },
      { id: 'at-bh-3', name: 'Albert Hall Museum', category: 'Museums', distance: '~3.2 km (approx.)', travel: 'Short drive', x: 30, y: 68, image: 'photo-1524492412937-b28074a5d7da', desc: 'Indo-Saracenic landmark housing historic royal carpets and pottery.' },
      { id: 'at-bh-4', name: 'Nahargarh Fort Terrace', category: 'Viewpoints', distance: '~12 km (approx.)', travel: 'Hill drive', x: 24, y: 26, image: 'photo-1599661046289-e31897846e41', desc: 'Classic hilltop vista looking out over Jaipur’s glowing rooftops.' },
    ],
  },
  'eco-nature-resort': {
    terrain: 'forest',
    viewpointsTitle: 'Forest Viewpoints & Trails',
    attractionsTitle: 'Nearby Waterfalls, Lakes & Peaks',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-ec-1', name: 'Canopy Birding Tower', category: 'Birdwatching', bestTime: '6:30 AM', image: 'photo-1441974231531-c6227db76b6e', desc: 'Elevated wooden deck at treetop level for spotting Malabar hornbills.' },
      { id: 'vp-ec-2', name: 'Misty Stream Valley', category: 'Forest View', bestTime: '7:45 AM', image: 'photo-1506744038136-46273834b3fb', desc: 'Quiet creek clearing framed by wild cardamom and giant ferns.' },
      { id: 'vp-ec-3', name: 'Cloud Meadow Lookout', category: 'Nature View', bestTime: '5:30 PM', image: 'photo-1476514525535-07fb3b4ae5f1', desc: 'Calm grass crest overlooking rolling Wayanad coffee ridges.' },
    ],
    attractions: [
      { id: 'at-ec-1', name: 'Chembra Peak Trail', category: 'Mountains', distance: '~14 km (approx.)', travel: 'Forest guide', x: 74, y: 28, image: 'photo-1470071459604-3b5ec3a7fe05', desc: 'Scenic Western Ghats ridge trek passing a natural heart-shaped lake.' },
      { id: 'at-ec-2', name: 'Soochipara Waterfalls', category: 'Waterfalls', distance: '~18 km (approx.)', travel: 'Eco drive', x: 26, y: 68, image: 'photo-1506744038136-46273834b3fb', desc: 'Three-tiered rainforest cascade surrounded by cool plunge pools.' },
      { id: 'at-ec-3', name: 'Banasura Sagar Lake', category: 'Lakes', distance: '~22 km (approx.)', travel: 'Hill road', x: 30, y: 26, image: 'photo-1499793983690-e29da59ef1c2', desc: 'Tranquil island-dotted reservoir nestled beneath forested peaks.' },
      { id: 'at-ec-4', name: 'Organic Spice Estate Walk', category: 'Local Experiences', distance: 'On-site', travel: 'Guided stroll', x: 66, y: 66, image: 'photo-1587061949409-02df41d5e562', desc: 'Explore pepper vines, coffee bushes, and cardamom beds on foot.' },
    ],
  },
  'spa-wellness-resort': {
    terrain: 'mountain',
    viewpointsTitle: 'Peaceful River & Sunrise Spaces',
    attractionsTitle: 'Nearby Spiritual & Nature Spots',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-sp-1', name: 'Sunrise Yoga Shala Deck', category: 'Sunrise View', bestTime: '6:00 AM', image: 'photo-1506126613408-eca07ce68773', desc: 'Timber meditation pavilion greeting calm Himalayan river mist.' },
      { id: 'vp-sp-2', name: 'Quiet Riverbend Overlook', category: 'River View', bestTime: '5:30 PM', image: 'photo-1545205597-3d9d02c29597', desc: 'Unwind along smooth boulders listening to rushing emerald waters.' },
      { id: 'vp-sp-3', name: 'Herbal Courtyard Garden', category: 'Garden Calm', bestTime: '4:00 PM', image: 'photo-1596178060671-7a80dc8059ea', desc: 'Fragrant tulsi and lemongrass beds surrounding warm tea alcoves.' },
    ],
    attractions: [
      { id: 'at-sp-1', name: 'Triveni Ghat', category: 'Temples', distance: '~7 km (approx.)', travel: 'Short drive', x: 30, y: 70, image: 'photo-1540555700478-4be289fbecef', desc: 'Sacred riverfront ghat famous for serene twilight Ganga Aarti lamps.' },
      { id: 'at-sp-2', name: 'Neer Garh Waterfall', category: 'Waterfalls', distance: '~5 km (approx.)', travel: 'Nature walk', x: 74, y: 30, image: 'photo-1506744038136-46273834b3fb', desc: 'Clear hillside cascade reached by a gentle wooded morning trail.' },
      { id: 'at-sp-3', name: 'Laxman Jhula Area', category: 'Heritage Sites', distance: '~3.5 km (approx.)', travel: 'Walk / auto', x: 64, y: 66, image: 'photo-1544161515-4ab6ce6db874', desc: 'Historic spiritual quarter lined with quiet shrines and river cafes.' },
      { id: 'at-sp-4', name: 'Beatles Ashram Gardens', category: 'Gardens', distance: '~6 km (approx.)', travel: 'River cab', x: 26, y: 28, image: 'photo-1600334129128-685c5582fd35', desc: 'Peaceful mural-filled forest ashram wrapped in quiet birdsong.' },
    ],
  },
  'heritage-palace-hotel': {
    terrain: 'heritage',
    viewpointsTitle: 'Palace, Lake & Sunset Points',
    attractionsTitle: 'Nearby Royal Heritage Attractions',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-hp-1', name: 'Sajjangarh Monsoon Palace', category: 'Sunset Point', bestTime: '5:55 PM', image: 'photo-1599661046289-e31897846e41', desc: 'Hilltop royal palace overlooking Udaipur’s shimmering lakes and Aravalli hills.' },
      { id: 'vp-hp-2', name: 'Lake Pichola Courtyard', category: 'Lake View', bestTime: '6:30 PM', image: 'photo-1561501900-3701fa6a0864', desc: 'Mirror-still evening water illuminated by warm palace facade lanterns.' },
      { id: 'vp-hp-3', name: 'Jharokha Arch Balcony', category: 'Architectural View', bestTime: '7:45 AM', image: 'photo-1578683010236-d716f9a3f461', desc: 'Hand-carved sandstone frames capturing calm dawn palace light.' },
    ],
    attractions: [
      { id: 'at-hp-1', name: 'City Palace Complex', category: 'Heritage Sites', distance: '~1.2 km (approx.)', travel: 'Boat / walk', x: 68, y: 36, image: 'photo-1587474260584-136574528ed5', desc: 'Grand sandstone and marble palace complex rising beside Lake Pichola.' },
      { id: 'at-hp-2', name: 'Lake Pichola Boat Ride', category: 'Lakes', distance: 'Private jetty', travel: 'Palace boat', x: 28, y: 66, image: 'photo-1564501049412-61c2a3083791', desc: 'Tranquil twilight sail circling historic island palaces.' },
      { id: 'at-hp-3', name: 'Bagore Ki Haveli Museum', category: 'Museums', distance: '~1.5 km (approx.)', travel: 'Old-city walk', x: 74, y: 68, image: 'photo-1524492412937-b28074a5d7da', desc: '18th-century waterfront mansion hosting nightly cultural dance.' },
      { id: 'at-hp-4', name: 'Fateh Sagar Promenade', category: 'Viewpoints', distance: '~4.5 km (approx.)', travel: 'Vintage car', x: 26, y: 26, image: 'photo-1566665797739-1674de7a421a', desc: 'Breezy lakeside promenade beloved for evening sunset drives.' },
    ],
  },
  'business-hotel': {
    terrain: 'city',
    viewpointsTitle: 'City Landmarks & Green Breaks',
    attractionsTitle: 'Business District & Transit Guide',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-bx-1', name: 'Executive Atrium Terrace', category: 'City View', bestTime: '6:00 PM', image: 'photo-1497366216548-37526070297c', desc: 'Evening unwind deck looking across Bengaluru’s illuminated tech skyline.' },
      { id: 'vp-bx-2', name: 'Cubbon Park Morning Path', category: 'Garden Calm', bestTime: '7:00 AM', image: 'photo-1441974231531-c6227db76b6e', desc: 'Shaded 300-acre canopy ideal for morning jogs before meetings.' },
      { id: 'vp-bx-3', name: 'UB City Plaza Deck', category: 'Dining District', bestTime: '7:30 PM', image: 'photo-1517502884422-41eaead166d4', desc: 'Upscale dining terraces and client entertainment minutes away.' },
    ],
    attractions: [
      { id: 'at-bx-1', name: 'Tech Park Corridor', category: 'Business District', distance: '~2.2 km (approx.)', travel: 'Express cab', x: 74, y: 34, image: 'photo-1497366811353-6870744d04b2', desc: 'Direct access to leading IT campuses and startup headquarters.' },
      { id: 'at-bx-2', name: 'Cubbon Park', category: 'Gardens', distance: '~8 km (approx.)', travel: 'City drive', x: 26, y: 28, image: 'photo-1470071459604-3b5ec3a7fe05', desc: 'Historic green lung dotted with heritage libraries and walking trails.' },
      { id: 'at-bx-3', name: 'MG Road Dining Hub', category: 'Markets', distance: '~7.5 km (approx.)', travel: 'Metro / cab', x: 30, y: 70, image: 'photo-1577412647305-991150c7d163', desc: 'Vibrant client dinner district connected directly via metro line.' },
      { id: 'at-bx-4', name: 'Airport Express Highway', category: 'Local Experiences', distance: '~42 km (approx.)', travel: 'Hotel sedan', x: 68, y: 70, image: 'photo-1573164713988-8665fc963095', desc: 'Smooth chauffeur-driven transfers arranged around flight schedules.' },
    ],
  },
  'family-holiday-resort': {
    terrain: 'mountain',
    viewpointsTitle: 'Family Sightseeing Viewpoints',
    attractionsTitle: 'Nearby Lakes, Caves & Fun Spots',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-fh-1', name: 'Tiger’s Leap Viewpoint', category: 'Valley View', bestTime: '5:30 PM', image: 'photo-1470071459604-3b5ec3a7fe05', desc: 'Dramatic cliffside vantage overlooking rolling green Sahyadri hills.' },
      { id: 'vp-fh-2', name: 'Pawna Lakeside Lawn', category: 'Lake View', bestTime: '6:00 PM', image: 'photo-1501785888041-af3ef285b470', desc: 'Breezy picnic meadows perfect for golden-hour family photos.' },
      { id: 'vp-fh-3', name: 'Resort Pool Sunset Deck', category: 'Resort View', bestTime: '5:45 PM', image: 'photo-1571003123894-1f0594d2b5d9', desc: 'Easy terrace view watching kids splash as fairy lights switch on.' },
    ],
    attractions: [
      { id: 'at-fh-1', name: 'Bhushi Dam', category: 'Waterfalls', distance: '~6 km (approx.)', travel: 'Short drive', x: 74, y: 68, image: 'photo-1506744038136-46273834b3fb', desc: 'Popular family picnic spot known for stepped monsoon cascades.' },
      { id: 'at-fh-2', name: 'Pawna Lake', category: 'Lakes', distance: '~16 km (approx.)', travel: 'Scenic drive', x: 24, y: 68, image: 'photo-1499793983690-e29da59ef1c2', desc: 'Calm lakeside retreat great for safe boating and sunset picnics.' },
      { id: 'at-fh-3', name: 'Karla Caves', category: 'Heritage Sites', distance: '~11 km (approx.)', travel: 'Family cab', x: 70, y: 28, image: 'photo-1524492412937-b28074a5d7da', desc: 'Ancient rock-cut Buddhist prayer halls carved into hillside stone.' },
      { id: 'at-fh-4', name: 'Lonavala Market & Chikki', category: 'Markets', distance: '~3.5 km (approx.)', travel: 'Easy drive', x: 28, y: 28, image: 'photo-1584132967334-10e028bd69f7', desc: 'Fun family stroll for famous walnut fudge and peanut chikki.' },
    ],
  },
  'private-villa-resort': {
    terrain: 'coastal',
    viewpointsTitle: 'Private Horizon & Coastal Spots',
    attractionsTitle: 'Nearby Beaches, Forts & Escapes',
    mapNote: 'Illustrative schematic layout · Approximate distances shown as demo content.',
    viewpoints: [
      { id: 'vp-pv-1', name: 'Private Infinity Terrace', category: 'Estate View', bestTime: '6:15 PM', image: 'photo-1613490493576-7fde63acd811', desc: 'Quiet sunset reflections stretching seamlessly from pool to palms.' },
      { id: 'vp-pv-2', name: 'Varsoli Sunset Point', category: 'Sunset Point', bestTime: '6:00 PM', image: 'photo-1510414842594-a61c69b5ae57', desc: 'Peaceful uncrowded coastline popular for golden twilight strolls.' },
      { id: 'vp-pv-3', name: 'Kanakeshwar Hill Crest', category: 'Hill View', bestTime: '7:00 AM', image: 'photo-1476514525535-07fb3b4ae5f1', desc: 'Shaded morning climb rewarded by sweeping coastal views.' },
    ],
    attractions: [
      { id: 'at-pv-1', name: 'Kolaba Sea Fort', category: 'Heritage Sites', distance: '~4 km (approx.)', travel: 'Boat / low tide', x: 74, y: 66, image: 'photo-1599661046289-e31897846e41', desc: '300-year-old coastal fortress rising dramatically out of the sea.' },
      { id: 'at-pv-2', name: 'Kashid White Beach', category: 'Beaches', distance: '~26 km (approx.)', travel: 'Coastal drive', x: 26, y: 68, image: 'photo-1507525428034-b723cf961d3e', desc: 'Wide serene stretch of pale sand backed by casuarina groves.' },
      { id: 'at-pv-3', name: 'Kanakeshwar Temple Hill', category: 'Temples', distance: '~12 km (approx.)', travel: 'Scenic drive', x: 68, y: 26, image: 'photo-1587061949409-02df41d5e562', desc: 'Forested hilltop shrine offering peaceful morning views.' },
      { id: 'at-pv-4', name: 'Private Jetty Coastline', category: 'Local Experiences', distance: '~5 km (approx.)', travel: 'Estate car', x: 28, y: 28, image: 'photo-1512917774080-9991f1c4c750', desc: 'Fast 20-minute private speedboat landing from South Mumbai.' },
    ],
  },
}
