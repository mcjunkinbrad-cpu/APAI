APAI FRONT OFFICE - CLICKABLES FIX

Fixed a JavaScript syntax error in index.html: an actual newline inside the mailto form-body string stopped the entire script from loading. The form now joins lines using a valid escaped newline.

Included: index.html, profile-picture.png, README.txt.

IMPORTANT: The supplied files did NOT include apai-eagle-logo.png or back-office.html or other back-office dependencies. Keep these existing files in your website repository; do not delete them. This ZIP is NOT a complete verified copy of the live website repository. Merge these supplied front-office files with your existing repository, preserving all other files.

Validation: JavaScript syntax checked with node --check. Live browser interaction and actual email client submission have not been tested.
