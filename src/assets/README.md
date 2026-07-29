Static assets (images, fonts, etc. that get imported directly into components)
go here. The Al Hadi Farmhouse logo itself is uploaded by the admin at runtime
via Settings and stored as a data URL in LocalStorage — it deliberately isn't
a static asset, so it survives without a rebuild and works after Vercel
deploys too.
