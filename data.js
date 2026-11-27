/* Fictional content shared by all pages. Prices are starting estimates. */
window.FORME = Object.freeze({
  timezone: "America/Los_Angeles",
  team: [
    {id:"emilio",name:"Emilio Rivera",shortName:"Emilio",role:"Founder & Barber",category:"barber",portrait:0,tags:["Skin fades","Classic cuts"],bio:"A clean fade and an easy conversation. Emilio blends old-school barbering with modern detail, taking his time to get every line just right."},
    {id:"sofia",name:"Sofia Martinez",shortName:"Sofia",role:"Senior Stylist",category:"salon",portrait:1,tags:["Lived-in color","Soft layers"],bio:"Sofia is all about hair that looks as good on a Tuesday as it does leaving the salon. Think soft movement, natural dimension, and effortless styling."},
    {id:"marcus",name:"Marcus Brooks",shortName:"Marcus",role:"Barber & Grooming Specialist",category:"barber",portrait:2,tags:["Beard work","Textured cuts"],bio:"From sharp lineups to a perfectly shaped beard, Marcus notices the little things. His chair comes with good music and a fresh perspective."},
    {id:"ava",name:"Ava Bennett",shortName:"Ava",role:"Stylist & Color Specialist",category:"salon",portrait:3,tags:["Balayage","Creative color"],bio:"Ava loves a transformation, big or small. She creates sun-kissed blondes, rich brunettes, and color that brings a little more personality to your day."}
  ],
  services: [
    {id:"signature-cut",name:"The Signature Cut",category:"barber",price:35,duration:30,description:"A tailored cut, clean finish, and a style that works long after you leave the chair."},
    {id:"skin-fade",name:"Skin Fade",category:"barber",price:45,duration:45,description:"Seamless blends, crisp edges, and attention to every angle. Finished your way."},
    {id:"cut-beard",name:"Cut & Beard",category:"barber",price:55,duration:60,description:"The full refresh. A custom haircut paired with a beard trim, shape, and finish."},
    {id:"beard-detail",name:"Beard Detail",category:"barber",price:20,duration:20,description:"A little shape goes a long way. Precision trimming, clean lines, and conditioning."},
    {id:"cut-style",name:"Cut & Style",category:"salon",price:65,duration:60,description:"A thoughtful consultation, relaxing wash, custom cut, and a beautiful blow-dry."},
    {id:"blowout",name:"The Blowout",category:"salon",price:45,duration:45,description:"Smooth and sleek or full of bounce. A wash and style for wherever the day takes you."},
    {id:"single-color",name:"Signature Color",category:"salon",price:110,duration:90,description:"Fresh roots, rich all-over color, or a subtle tonal shift. Finished with a blow-dry."},
    {id:"balayage",name:"Balayage & Dimension",category:"salon",price:180,duration:150,description:"Hand-painted brightness and soft, dimensional color that grows out beautifully."}
  ],
  // Sunday through Saturday; closed Mondays. Minutes since midnight.
  hours: [[600,900],null,[540,1140],[540,1140],[540,1140],[540,1140],[540,1020]]
});
