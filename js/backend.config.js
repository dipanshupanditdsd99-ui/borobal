/* ==========================================================================
   BOROBAL — memories backend settings
   --------------------------------------------------------------------------
   Leave this file as-is and the site still works:
     • running `npm start`  -> local server handles everything
     • on GitHub Pages       -> wall shows the memories committed to the repo,
                               uploading is disabled

   To let ANYONE upload straight to the live site, add your free Supabase
   details here (5-minute setup, see  supabase/SETUP.md), then commit.
   ========================================================================== */
window.BOROBAL_CONFIG = {

  /* 'auto'  -> local server first, then Supabase, then static   (recommended)
     'supabase' -> always use Supabase
     'none'  -> never use Supabase                                     */
  mode: 'auto',

  supabase: {
    /* Project URL  —  https://xxxxxxxxxxxx.supabase.co   (no trailing slash) */
    url: '',

    /* anon public key — the long "eyJ..." key in Project Settings > API      */
    anonKey: '',

    /* storage bucket name — create a PUBLIC bucket called "memories"         */
    bucket: 'memories'
  }
};
