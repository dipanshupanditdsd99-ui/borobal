PLACE YOUR FRIENDS' PHOTOS HERE
================================

Drop the files in this folder — the site finds them automatically
(no editing of js/data.js needed).

AVATARS
-------
Name the file exactly after the friend's `id` from `js/data.js`:

    arjun.jpg
    kabir.jpg
    ishita.jpg
    rohan.jpg
    meera.jpg
    dev.jpg

GALLERY PHOTOS (optional)
--------------------------
Name them `<id>-<gallery label>` (spaces become dashes):

    arjun-goa.jpg       -> "Goa 2021"
    arjun-rooftop.jpg   -> "Rooftop"
    arjun-biryani.jpg   -> "Biryani run"
    arjun-bike.jpg      -> "Bike trip"

Tips
----
* JPG or PNG both work. WebP works too.
* Square photos (1:1) look best — they are cropped into a circle.
* Recommended size: 600 x 600 pixels or larger.
* Use lowercase file names to match exactly.
* If a photo is missing, the site shows a nice gradient avatar with
  the friend's initials instead — nothing breaks.
* Photo auto-detection works on the live site too. The server refreshes
  photos.json (the file listing) every time it starts serving /api/photos,
  so after dropping photos in, commit that file as well:

      git add assets/photos && git commit -m "new photos" && git push

  Or just run `npm start` once locally and push the updated photos.json.

If you prefer setting paths by hand, edit js/data.js instead:

    photo: 'assets/photos/arjun.jpg',

    gallery:      ['Goa 2021', 'Rooftop', 'Biryani run', 'Bike trip'],
    galleryPhotos:['assets/photos/arjun-goa.jpg',
                   'assets/photos/arjun-rooftop.jpg',
                   'assets/photos/arjun-biryani.jpg',
                   'assets/photos/arjun-bike.jpg'],
