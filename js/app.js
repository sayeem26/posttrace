/* PostTrace — UI controller, deep filter drawers, First-Post binary search, and local persistence. */
(function () {
  'use strict';

  var B = window.PostTraceBuilders;
  var S = window.PostTraceStorage;

  var LANGUAGES = [
    ['', 'Any language'],
    ['en', 'English'],
    ['nl', 'Dutch'],
    ['de', 'German'],
    ['fr', 'French'],
    ['es', 'Spanish'],
    ['it', 'Italian'],
    ['pt', 'Portuguese'],
    ['pl', 'Polish'],
    ['ru', 'Russian'],
    ['uk', 'Ukrainian'],
    ['ar', 'Arabic'],
    ['tr', 'Turkish'],
    ['fa', 'Persian'],
    ['he', 'Hebrew'],
    ['hi', 'Hindi'],
    ['zh', 'Chinese'],
    ['ja', 'Japanese']
  ];

  var PLATFORM_PATHS = {
    facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
    x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
    bluesky: 'M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026',
    threads: 'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z',
    linkedin: 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.9-3-1.9 0-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h0c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3ZM5.3 7.4c-1.1 0-2.1-.9-2.1-2.1 0-1.1.9-2.1 2.1-2.1 1.1 0 2.1.9 2.1 2.1 0 1.1-.9 2.1-2.1 2.1ZM7.1 20.5H3.6V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.5C0 23.2.8 24 1.8 24h20.5c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z',
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    pinterest: 'M12 0C5.4 0 0 5.4 0 12c0 5.1 3.2 9.4 7.6 11.2-.1-.9-.2-2.4 0-3.4.2-.9 1.4-6 1.4-6s-.4-.7-.4-1.8c0-1.7 1-2.9 2.2-2.9 1 0 1.5.8 1.5 1.7 0 1-.7 2.6-1 4-.3 1.2.6 2.2 1.8 2.2 2.1 0 3.8-2.2 3.8-5.5 0-2.9-2.1-4.9-5-4.9-3.4 0-5.4 2.6-5.4 5.2 0 1 .4 2.1.9 2.7.1.1.1.2.1.3-.1.4-.3 1.2-.3 1.4-.1.2-.2.3-.4.2-1.5-.7-2.4-2.9-2.4-4.6 0-3.8 2.7-7.3 7.9-7.3 4.2 0 7.4 3 7.4 6.9 0 4.1-2.6 7.5-6.2 7.5-1.2 0-2.4-.6-2.8-1.4l-.7 2.8c-.3 1-1 2.4-1.5 3.1 1.1.3 2.3.5 3.6.5 6.6 0 12-5.4 12-12S18.6 0 12 0Z',
    reddit: 'M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z',
    youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
    mastodon: 'M23.3 5.3C22.9 2.7 20.7.7 18 .3 17.5.2 15.8 0 11.8 0c-4 0-4.8.2-5.3.3C3.9.7 1.5 2.5.9 5.1c-.3 1.3-.3 2.7-.2 4 .1 1.9.1 3.7.3 5.6.1 1.2.3 2.5.6 3.7.6 2.2 2.8 4.1 5 4.9 2.3.8 4.8.9 7.3.4.3-.1.5-.1.8-.2.6-.2 1.3-.4 1.8-.8v-1.8a20.3 20.3 0 0 1-4.7.5c-2.7 0-3.5-1.3-3.7-1.8-.2-.5-.3-1-.3-1.4 1.5.4 3.1.5 4.6.5.4 0 .8 0 1.1 0 1.6 0 3.2-.1 4.8-.4 2.4-.5 4.8-1.9 5-5.6 0-.1 0-1.5 0-1.7 0-.5.2-3.6 0-5.5Zm-3.7 9.2H17V8.3c0-1.3-.6-2-1.7-2-1.2 0-1.8.8-1.8 2.4v3.4h-2.5V8.7c0-1.6-.6-2.4-1.8-2.4-1.1 0-1.7.7-1.7 2v6.2H4.8V8.1c0-1.3.3-2.4 1-3.1.7-.8 1.6-1.2 2.7-1.2 1.3 0 2.3.5 3 1.5l.6 1.1.6-1.1c.7-1 1.7-1.5 3-1.5 1.1 0 2 .4 2.7 1.2.7.8 1 1.8 1 3.1Z',
    googlenews: 'M21.2666 21.2a.6141.6141 0 0 1-.6128.6128H3.3446a.614.614 0 0 1-.6128-.6128V8.1153a.6141.6141 0 0 1 .6128-.6128h17.3091a.6141.6141 0 0 1 .6128.6128V21.2zm-3.0315-3.4196v-1.1957a.0803.0803 0 0 0-.0803-.0803h-5.3725v1.3619h5.3725a.0817.0817 0 0 0 .0804-.083l-.0001-.0029zm.8171-2.5875v-1.2012a.0803.0803 0 0 0-.079-.0817h-6.191v1.3619h6.1896a.079.079 0 0 0 .0804-.0776v-.0041.0027zm-.8171-2.5875v-1.2066a.0803.0803 0 0 0-.0803-.0803h-5.3725v1.3619h5.3725a.0816.0816 0 0 0 .0803-.079v.004zM8.1492 14.0448v1.2257h1.7704c-.1457.749-.8049 1.2924-1.7704 1.2924-1.0906-.0405-1.9418-.9574-1.9013-2.048.0384-1.0338.8676-1.8629 1.9013-1.9013a1.77 1.77 0 0 1 1.2529.4903l.9342-.9329a3.1405 3.1405 0 0 0-2.1871-.8525c-1.8051 0-3.2684 1.4633-3.2684 3.2684 0 1.8051 1.4633 3.2684 3.2684 3.2684 1.8889 0 3.1323-1.3278 3.1323-3.1976a3.941 3.941 0 0 0-.0518-.6183l-3.0805.0054zM2.2701 7.6537a.6156.6156 0 0 1 .6128-.6128h12.1545l-1.2692-3.4904a.5952.5952 0 0 0-.7436-.3827L.3676 7.7749a.5938.5938 0 0 0-.3228.7749l2.2253 6.112V7.6537za.6156.6156 0 0 1 .6128-.6128h12.1545l-1.2692-3.4904a.5952.5952 0 0 0-.7436-.3827L.3676 7.7749a.5938.5938 0 0 0-.3228.7749l2.2253 6.112V7.6537zm21.3116-.3105l-8.803-2.3683.7517 2.0659h5.5836a.6141.6141 0 0 1 .6128.6128v8.7948l2.2471-8.3659a.5923.5923 0 0 0-.3922-.7393zm-4.4955-1.6738V2.7946a.6101.6101 0 0 0-.6115-.6074H5.5236a.6101.6101 0 0 0-.6156.6046v2.8368l8.3904-3.0519a.5937.5937 0 0 1 .7422.3895l.5447 1.498 4.5009 1.2052z',
    rumble: 'M14.5 13.5a1.9 1.9 0 0 0 0-2.9 21.2 21.2 0 0 0-4.3-2.8c-1.1-.5-2.3.2-2.4 1.4a23.5 23.5 0 0 0-.1 5.5c.1 1.2 1.3 2 2.4 1.5a19.6 19.6 0 0 0 4.5-2.7Zm6.9-5.4a5.6 5.6 0 0 1 0 7.9A26.1 26.1 0 0 1 8.3 23.8c-2.7.7-5.4-.9-6.2-3.6-1.5-5.2-1.3-11.1.2-16.3C3 1.2 5.6-.5 8.3.1c4.9 1.2 9.5 4.2 13.1 8Z',
    vk: 'M9.5 0h5c1.7 0 2.9.6 3.8 1.5.9.9 1.3 2.1 1.5 3.8v9.4c-.2 1.7-.6 2.9-1.5 3.8-.9.9-2.1 1.3-3.8 1.5H9.5c-1.7-.2-2.9-.6-3.8-1.5-.9-.9-1.3-2.1-1.5-3.8V5.3c.2-1.7.6-2.9 1.5-3.8C6.6.6 7.8 0 9.5 0ZM6.8 7.3H4.1c.1 6.2 3.3 10 8.7 10h.3v-3.6c2 .2 3.5 1.7 4.1 3.6h2.8c-.8-2.8-2.8-4.4-4.1-5 1.3-.7 3.1-2.5 3.5-5h-2.6c-.6 2-2.2 3.8-3.8 4V7.3h-2.5v6.9c-1.6-.4-3.6-2.3-3.7-6.9Z',
    weibo: 'M10.1 20.3c-4 .4-7.4-1.4-7.7-4-.3-2.6 2.8-5 6.7-5.4 4-.4 7.4 1.4 7.7 4 .3 2.6-2.8 5-6.7 5.4Zm9.9-8.7c-.3-.1-.6-.2-.4-.6.4-1 .4-1.8 0-2.4-.8-1.1-2.9-1.1-5.4 0 0 0-.8.3-.6-.3.4-1.2.3-2.2-.3-2.8-1.3-1.3-4.9 0-7.9 3.1C1.3 10.9 0 13.3 0 15.3c0 4 5.1 6.4 10.1 6.4 6.5 0 10.9-3.8 10.9-6.8 0-1.8-1.5-2.9-2.9-3.3Z',
    tumblr: 'M14.6 24c-5.1 0-7-3.8-7-6.4V9.7H5.1V6.6c3.6-1.3 4.5-4.6 4.7-6.5C9.8.1 9.9 0 10 0h3.5v6.1h4.8v3.6h-4.8v7.5c0 1 .4 2.4 2.2 2.4h.1c.6 0 1.5-.2 1.9-.4l1.2 3.4c-.4.6-2.4 1.4-4.2 1.4h-.1Z',
    twitch: 'M11.6 4.7h1.7v5.1h-1.7V4.7Zm4.7 0H18v5.1h-1.7V4.7ZM6 0 1.7 4.3v15.4h5.1V24l4.3-4.3h3.4l7.8-7.7V0H6Zm14.6 11.1-3.4 3.4h-3.4l-3 3v-3H6.9V1.7h13.7v9.4Z',
    quora: 'M7.4.9a12 12 0 0 1 13.9 18.6l2.4 2.4c.7.7.2 2-.8 2H11.8A12 12 0 0 1 7.4.9Zm7.3 4.4a7.2 7.2 0 1 0-5.5 13.3 7.2 7.2 0 0 0 5.5-13.3Z',
    substack: 'M22.5 8.2H1.5V5.4h21v2.8ZM1.5 10.8V24L12 18.1 22.5 24V10.8H1.5ZM22.5 0H1.5v2.8h21V0Z',
    whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'
  };

  var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function copyText(text, onDone) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () { fallbackCopy(text, onDone); });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      if (onDone) onDone();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function prettyDate(iso) {
    var d = B.parseIsoDate(iso);
    if (!d) return iso;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function platformLogoHtml(platform) {
    var path = PLATFORM_PATHS[platform.id];
    var inner = path
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'
      : '<b>' + esc(platform.name.charAt(0)) + '</b>';
    return '<span class="plogo" style="--pcolor:' + esc(platform.color) + '" aria-hidden="true">' + inner + '</span>';
  }

  function init() {
    var qInput = $('q');
    var qClear = $('q-clear');
    var searchForm = $('search-form');
    var feedback = $('search-feedback');
    var grid = $('platform-grid');
    var previewLabel = $('preview-label');
    var previewUrl = $('preview-url');
    var previewCopy = $('preview-copy');
    var previewOpen = $('preview-open');
    var clockNote = $('clock-note');
    var tierTabs = document.querySelectorAll('#tier-tabs .tier-tab');

    var activeTier = 'all';
    var currentPreview = { label: '', url: '', platformId: '', platformName: '', preset: '' };
    var deepControllers = [];
    var finderControllers = [];

    clockNote.textContent = 'Local date ' + B.localDay();

    /* Safely parse #q= and optional open=plat:tab deep link without throwing on malformed % sequences */
    var initialOpen = null;
    var rawHashMatch = location.hash.match(/[#&]q=([^&]*)/);
    var rawOpenMatch = (location.search + location.hash).match(/[?#&]open=([a-z]+)(?::([a-z]+))?/i);
    if (rawOpenMatch) {
      initialOpen = { plat: rawOpenMatch[1].toLowerCase(), tab: (rawOpenMatch[2] || 'deep').toLowerCase() };
    }
    if (rawHashMatch && rawHashMatch[1]) {
      try {
        qInput.value = decodeURIComponent(rawHashMatch[1]);
      } catch (e) {
        qInput.value = rawHashMatch[1];
      }
      if (window.history && window.history.replaceState) {
        try {
          history.replaceState(null, '', location.pathname + location.search);
        } catch (e) {}
      }
    }

    function showFeedback(msg, tone) {
      feedback.textContent = msg || '';
      feedback.className = 'search-feedback' + (tone ? ' ' + tone : '');
    }

    function setPreview(label, url, meta) {
      currentPreview = Object.assign({ label: label, url: url }, meta || {});
      if (!url) {
        previewLabel.textContent = 'URL preview';
        previewUrl.textContent = 'Enter a keyword to inspect target URLs before opening.';
        previewCopy.disabled = true;
        previewOpen.setAttribute('href', '#');
        previewOpen.setAttribute('aria-disabled', 'true');
        return;
      }
      previewLabel.textContent = label || 'Target URL';
      previewUrl.textContent = url;
      previewCopy.disabled = false;
      previewOpen.setAttribute('href', url);
      previewOpen.removeAttribute('aria-disabled');
    }

    function recordLaunch(platformId, platformName, presetLabel, url) {
      var v = B.normalizeQuery(qInput.value);
      if (!v || !url) return;
      S.markVisitedForQuery(v.toLowerCase(), platformId + ':' + presetLabel);
      S.addHistory({
        q: v,
        platformId: platformId,
        platformName: platformName,
        preset: presetLabel,
        url: url
      });
      refreshDoneMarks();
      renderHistory();
    }

    function refreshDoneMarks() {
      var v = B.normalizeQuery(qInput.value).toLowerCase();
      var visited = S.getVisitedForQuery(v);
      grid.querySelectorAll('.pbtn').forEach(function (a) {
        var key = a.dataset.p + ':' + a.dataset.flabel;
        var isDone = Boolean(v && visited[key]);
        a.classList.toggle('pbtn--done', isDone);
        var checkEl = a.querySelector('.done-icon');
        if (checkEl) checkEl.hidden = !isDone;
      });
    }

    function renderGrid() {
      var frag = document.createDocumentFragment();
      B.PLATFORMS.forEach(function (p) {
        var card = document.createElement('article');
        card.className = 'pcard' + (p.deep ? ' deep' : '');
        card.dataset.p = p.id;
        card.dataset.tier = p.tier;

        var btnsHtml = p.presets.map(function (pr) {
          var cls = 'pbtn' + (pr.dork ? ' pbtn--index' : '');
          return '<a class="' + cls + '" data-p="' + esc(p.id) + '" data-pname="' + esc(p.name) +
            '" data-f="' + esc(pr.id) + '" data-flabel="' + esc(pr.label) +
            '" href="#" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-disabled="true">' +
            '<span>' + esc(pr.label) + '</span>' +
            '<span class="done-icon" hidden>' + CHECK_SVG + '</span></a>';
        }).join('');

        var moreBtnHtml = p.deep
          ? '<button type="button" class="pmore" aria-expanded="false">More options</button>'
          : '';

        card.innerHTML =
          '<div class="phead">' +
            platformLogoHtml(p) +
            '<div class="ptitle-wrap">' +
              '<h3 class="pname">' + esc(p.name) + '</h3>' +
              '<span class="ptier">' + esc(p.tierLabel) + '</span>' +
            '</div>' +
            moreBtnHtml +
          '</div>' +
          '<div class="pbtns">' + btnsHtml + '</div>' +
          (p.deep ? '<div class="pdeep" hidden></div>' : '');

        frag.appendChild(card);
      });
      grid.appendChild(frag);
    }

    function initDeepCards() {
      grid.querySelectorAll('.pcard.deep').forEach(function (card) {
        var plat = card.dataset.p;
        var pObj = B.PLATFORMS.find(function (x) { return x.id === plat; });
        var deep = card.querySelector('.pdeep');
        var moreBtn = card.querySelector('.pmore');

        var titleDeep = plat === 'facebook' ? 'Facebook Deep Search' : (plat === 'x' ? 'X Deep Search' : 'Bluesky Deep Search');
        deep.innerHTML =
          '<div class="ptabs" role="tablist">' +
            '<button type="button" role="tab" class="ptab-btn on" data-tab="deep" aria-selected="true">' + esc(titleDeep) + '</button>' +
            '<button type="button" role="tab" class="ptab-btn" data-tab="first" aria-selected="false">Find the First Post</button>' +
          '</div>' +
          '<div class="ptab-panel" data-panel="deep"></div>' +
          '<div class="ptab-panel" data-panel="first" hidden></div>';

        moreBtn.addEventListener('click', function () {
          var willOpen = deep.hidden;
          deep.hidden = !willOpen;
          card.classList.toggle('open', willOpen);
          moreBtn.setAttribute('aria-expanded', String(willOpen));
          moreBtn.textContent = willOpen ? 'Less options' : 'More options';
          if (willOpen) {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });

        var tabs = deep.querySelectorAll('.ptab-btn');
        tabs.forEach(function (tab) {
          tab.addEventListener('click', function () {
            tabs.forEach(function (x) {
              var on = x === tab;
              x.classList.toggle('on', on);
              x.setAttribute('aria-selected', String(on));
            });
            deep.querySelectorAll('.ptab-panel').forEach(function (panel) {
              panel.hidden = panel.dataset.panel !== tab.dataset.tab;
            });
          });
        });

        var deepContainer = deep.querySelector('[data-panel="deep"]');
        var firstContainer = deep.querySelector('[data-panel="first"]');

        if (plat === 'facebook') {
          deepControllers.push(mountFacebookDeep(deepContainer, card, moreBtn, pObj));
        } else {
          deepControllers.push(mountOperatorDeep(deepContainer, card, moreBtn, pObj));
        }
        finderControllers.push(mountFirstPost(firstContainer, pObj));
      });
    }

    function mountFacebookDeep(container, card, moreBtn, pObj) {
      var kind = 'posts';
      var whenMode = 'any';

      container.innerHTML =
        '<p class="ptab-lede">Build Facebook Graph search filters locally (posts, people, photos, videos, pages, places, events, and groups).</p>' +
        '<div class="drow">' +
          '<p class="dlab">Search for</p>' +
          '<div class="dbody"><div class="seg-group" id="fb-kind" role="radiogroup" aria-label="Facebook search type">' +
            '<button type="button" class="seg-btn on" data-w="posts" role="radio" aria-checked="true">Posts</button>' +
            '<button type="button" class="seg-btn" data-w="people" role="radio" aria-checked="false">People</button>' +
            '<button type="button" class="seg-btn" data-w="photos" role="radio" aria-checked="false">Photos</button>' +
            '<button type="button" class="seg-btn" data-w="videos" role="radio" aria-checked="false">Videos</button>' +
            '<button type="button" class="seg-btn" data-w="pages" role="radio" aria-checked="false">Pages</button>' +
            '<button type="button" class="seg-btn" data-w="places" role="radio" aria-checked="false">Places</button>' +
            '<button type="button" class="seg-btn" data-w="events" role="radio" aria-checked="false">Events</button>' +
            '<button type="button" class="seg-btn" data-w="groups" role="radio" aria-checked="false">Groups</button>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="posts photos videos events">' +
          '<p class="dlab">When</p>' +
          '<div class="dbody">' +
            '<div class="seg-group" id="fb-when" role="radiogroup" aria-label="Date range">' +
              '<button type="button" class="seg-btn on" data-w="any" role="radio" aria-checked="true">Any time</button>' +
              '<button type="button" class="seg-btn" data-w="day" role="radio" aria-checked="false">One day</button>' +
              '<button type="button" class="seg-btn" data-w="month" role="radio" aria-checked="false">One month</button>' +
              '<button type="button" class="seg-btn" data-w="year" role="radio" aria-checked="false">One year</button>' +
              '<button type="button" class="seg-btn" data-w="range" role="radio" aria-checked="false">Between dates</button>' +
            '</div>' +
            '<div class="fields" id="fb-when-inputs" hidden>' +
              '<label class="field" data-for="day">Day <input type="date" id="fb-day" min="2004-02-04"></label>' +
              '<label class="field" data-for="month">Month <input type="month" id="fb-month" min="2004-02"></label>' +
              '<label class="field" data-for="year">Year <input type="number" id="fb-year" min="2004" max="2100" placeholder="2020"></label>' +
              '<label class="field" data-for="range">From <input type="date" id="fb-from" min="2004-02-04"></label>' +
              '<label class="field" data-for="range">Until <input type="date" id="fb-to" min="2004-02-04"></label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="drow" data-kinds="posts photos videos events">' +
          '<p class="dlab">Where</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field field--wide">Location ID <input type="text" id="fb-loc" inputmode="numeric" placeholder="e.g. 106423786059675 (Buenos Aires)"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="posts photos">' +
          '<p class="dlab">Who</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field field--wide">Posted by (person or page ID) <input type="text" id="fb-author" inputmode="numeric" placeholder="e.g. 4"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="posts">' +
          '<p class="dlab">Group</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field field--wide">In group (group ID) <input type="text" id="fb-group" inputmode="numeric" placeholder="Numeric Group ID"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="people" hidden>' +
          '<p class="dlab">People</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field">Lives in (city ID) <input type="text" id="fb-city" inputmode="numeric" placeholder="City ID"></label>' +
            '<label class="field">Went to (school ID) <input type="text" id="fb-school" inputmode="numeric" placeholder="School ID"></label>' +
            '<label class="field">Works at (employer ID) <input type="text" id="fb-employer" inputmode="numeric" placeholder="Employer ID"></label>' +
            '<label class="field">Friends of (person ID) <input type="text" id="fb-friends" inputmode="numeric" placeholder="Person ID"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="videos" hidden>' +
          '<p class="dlab">Video</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field">Source <select id="fb-vsrc"><option value="">Any video</option><option value="live">Live videos</option><option value="episode">Shows</option><option value="feed">From the feed</option></select></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow" data-kinds="pages" hidden>' +
          '<p class="dlab">Pages</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="check-label"><input type="checkbox" id="fb-verified"> Verified pages only</label>' +
            '<label class="field">Category ID <input type="text" id="fb-category" inputmode="numeric" placeholder="Category ID"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow">' +
          '<p class="dlab">ID Helper</p>' +
          '<div class="dbody">' +
            '<div class="fields">' +
              '<label class="field field--wide">Paste Facebook profile, page, group, or event URL <input type="text" id="fb-id-url" placeholder="https://www.facebook.com/groups/123456789/"></label>' +
              '<button type="button" class="btn btn-sm" id="fb-id-extract">Extract ID</button>' +
            '</div>' +
            '<div id="fb-id-output" aria-live="polite"></div>' +
          '</div>' +
        '</div>' +
        '<div class="dactions">' +
          '<div class="check-row" data-kinds="posts">' +
            '<label class="check-label" id="fb-public-label"><input type="checkbox" id="fb-public"> Public posts only</label>' +
            '<label class="check-label"><input type="checkbox" id="fb-recent"> Newest first</label>' +
          '</div>' +
          '<a class="btn btn-primary" id="fb-go" href="#" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-disabled="true" style="height:38px">Search Facebook posts</a>' +
          '<button type="button" class="btn btn-sm" id="fb-copy" disabled>Copy URL</button>' +
          '<span class="dnote" id="fb-note">Enter a keyword at the top first</span>' +
        '</div>' +
        '<p class="helper-note helper-note--warn" id="fb-author-collision" hidden>Note: "Public posts only" is disabled while Posted by ID is filled, because Facebook uses the same <code>rp_author:0</code> filter slot for both.</p>';

      var kindBtns = container.querySelectorAll('#fb-kind button');
      var whenBtns = container.querySelectorAll('#fb-when button');
      var whenInputsWrap = container.querySelector('#fb-when-inputs');
      var goBtn = container.querySelector('#fb-go');
      var copyBtn = container.querySelector('#fb-copy');
      var noteEl = container.querySelector('#fb-note');
      var authorInput = container.querySelector('#fb-author');
      var publicInput = container.querySelector('#fb-public');
      var publicLabel = container.querySelector('#fb-public-label');
      var collisionNote = container.querySelector('#fb-author-collision');
      var idInput = container.querySelector('#fb-id-url');
      var idExtractBtn = container.querySelector('#fb-id-extract');
      var idOutput = container.querySelector('#fb-id-output');

      var KIND_LABELS = {
        posts: 'posts', people: 'people', photos: 'photos', videos: 'videos',
        pages: 'pages', places: 'places', events: 'events', groups: 'groups'
      };

      function syncVisibility() {
        container.querySelectorAll('[data-kinds]').forEach(function (el) {
          var allowed = el.dataset.kinds.split(' ');
          el.hidden = allowed.indexOf(kind) < 0;
        });
        whenInputsWrap.hidden = whenMode === 'any';
        whenInputsWrap.querySelectorAll('[data-for]').forEach(function (lbl) {
          lbl.hidden = lbl.dataset.for !== whenMode;
        });
        goBtn.textContent = 'Search Facebook ' + KIND_LABELS[kind];
      }

      function computeSpan() {
        if (whenMode === 'day') {
          var d = container.querySelector('#fb-day').value;
          return d ? [d, d] : null;
        }
        if (whenMode === 'month') {
          var m = container.querySelector('#fb-month').value;
          if (!m) return null;
          var y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
          var lastDay = new Date(y, mo, 0).getDate();
          return [m + '-01', m + '-' + String(lastDay).padStart(2, '0')];
        }
        if (whenMode === 'year') {
          var yr = Number(container.querySelector('#fb-year').value);
          return yr >= 2004 && yr <= 2100 ? [yr + '-01-01', yr + '-12-31'] : null;
        }
        if (whenMode === 'range') {
          var a = container.querySelector('#fb-from').value;
          var b = container.querySelector('#fb-to').value;
          return a && b && a <= b ? [a, b] : null;
        }
        return [];
      }

      function update() {
        var hasAuthor = Boolean(B.cleanDigits(authorInput.value));
        var authorVisible = !authorInput.closest('[data-kinds]').hidden;
        if (kind === 'posts' && authorVisible && hasAuthor) {
          publicInput.disabled = true;
          publicLabel.classList.add('is-disabled');
          collisionNote.hidden = false;
        } else {
          publicInput.disabled = false;
          publicLabel.classList.remove('is-disabled');
          collisionNote.hidden = true;
        }

        var v = B.normalizeQuery(qInput.value);
        var whenRow = container.querySelector('#fb-day').closest('[data-kinds]');
        var sp = whenRow && whenRow.hidden ? [] : computeSpan();

        var modified = kind !== 'posts' || whenMode !== 'any' ||
          Boolean(B.cleanDigits(container.querySelector('#fb-loc').value)) ||
          Boolean(B.cleanDigits(authorInput.value)) ||
          Boolean(B.cleanDigits(container.querySelector('#fb-group').value)) ||
          Boolean(B.cleanDigits(container.querySelector('#fb-city').value)) ||
          Boolean(B.cleanDigits(container.querySelector('#fb-school').value)) ||
          Boolean(B.cleanDigits(container.querySelector('#fb-employer').value)) ||
          Boolean(B.cleanDigits(container.querySelector('#fb-friends').value)) ||
          Boolean(container.querySelector('#fb-vsrc').value) ||
          container.querySelector('#fb-verified').checked ||
          Boolean(B.cleanDigits(container.querySelector('#fb-category').value)) ||
          publicInput.checked ||
          container.querySelector('#fb-recent').checked;

        card.classList.toggle('has-modified', modified);
        moreBtn.classList.toggle('modified', modified);

        var err = '';
        if (!v) err = 'Enter a keyword at the top first';
        else if (sp === null) err = whenMode === 'range' ? 'Select valid From and Until dates (From <= Until)' : 'Pick the ' + whenMode;

        if (err) {
          goBtn.setAttribute('aria-disabled', 'true');
          goBtn.setAttribute('href', '#');
          copyBtn.disabled = true;
          noteEl.textContent = err;
          noteEl.className = 'dnote' + (v ? ' dnote--err' : '');
          return '';
        }

        var opts = { kind: kind };
        if (sp.length) {
          opts.from = sp[0];
          opts.to = sp[1];
        }
        opts.loc = container.querySelector('#fb-loc').value;
        opts.author = authorInput.value;
        opts.group = container.querySelector('#fb-group').value;
        opts.city = container.querySelector('#fb-city').value;
        opts.school = container.querySelector('#fb-school').value;
        opts.employer = container.querySelector('#fb-employer').value;
        opts.friends = container.querySelector('#fb-friends').value;
        opts.vsrc = container.querySelector('#fb-vsrc').value;
        opts.verified = container.querySelector('#fb-verified').checked;
        opts.category = container.querySelector('#fb-category').value;
        opts.publicOnly = publicInput.checked && !hasAuthor;
        opts.recent = container.querySelector('#fb-recent').checked;

        var url = B.buildUrl('facebook', v, 'custom', opts, B.localDay());
        goBtn.removeAttribute('aria-disabled');
        goBtn.setAttribute('href', url);
        copyBtn.disabled = false;
        noteEl.textContent = 'Opens Facebook in a new tab';
        noteEl.className = 'dnote';
        return url;
      }

      kindBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          kind = b.dataset.w;
          kindBtns.forEach(function (x) {
            var on = x === b;
            x.classList.toggle('on', on);
            x.setAttribute('aria-checked', String(on));
          });
          syncVisibility();
          var url = update();
          if (url) setPreview('Facebook · Custom (' + kind + ')', url, { platformId: 'facebook', platformName: 'Facebook', preset: 'custom:' + kind });
        });
      });

      whenBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          whenMode = b.dataset.w;
          whenBtns.forEach(function (x) {
            var on = x === b;
            x.classList.toggle('on', on);
            x.setAttribute('aria-checked', String(on));
          });
          syncVisibility();
          var url = update();
          if (url) setPreview('Facebook · Custom (' + kind + ')', url, { platformId: 'facebook', platformName: 'Facebook', preset: 'custom:' + kind });
        });
      });

      container.querySelectorAll('input, select').forEach(function (el) {
        if (el === idInput) return;
        el.addEventListener('input', function () {
          var url = update();
          if (url) setPreview('Facebook · Custom (' + kind + ')', url, { platformId: 'facebook', platformName: 'Facebook', preset: 'custom:' + kind });
        });
        el.addEventListener('change', function () {
          var url = update();
          if (url) setPreview('Facebook · Custom (' + kind + ')', url, { platformId: 'facebook', platformName: 'Facebook', preset: 'custom:' + kind });
        });
      });

      goBtn.addEventListener('click', function (e) {
        if (goBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
          if (!B.normalizeQuery(qInput.value)) qInput.focus();
          return;
        }
        recordLaunch('facebook', 'Facebook', 'custom:' + kind, goBtn.href);
      });

      copyBtn.addEventListener('click', function () {
        var url = goBtn.getAttribute('href');
        if (!url || url === '#') return;
        copyText(url, function () {
          copyBtn.textContent = 'Copied';
          setTimeout(function () { copyBtn.textContent = 'Copy URL'; }, 1400);
        });
      });

      function runIdExtract() {
        var res = B.extractFacebookIdFromUrl(idInput.value);
        if (res.status === 'empty') {
          idOutput.innerHTML = '';
          idInput.focus();
          return;
        }
        if (res.status === 'invalid') {
          idOutput.innerHTML = '<div class="id-result id-result--warn">' + esc(res.message) + '</div>';
          return;
        }
        if (res.status === 'id') {
          var targetsByKind = {
            posts: [['#fb-author', 'Posted by'], ['#fb-loc', 'Location'], ['#fb-group', 'Group']],
            photos: [['#fb-author', 'Posted by'], ['#fb-loc', 'Location']],
            videos: [['#fb-loc', 'Location']],
            events: [['#fb-loc', 'Location']],
            people: [['#fb-city', 'City'], ['#fb-school', 'School'], ['#fb-employer', 'Employer'], ['#fb-friends', 'Friends of']],
            pages: [['#fb-category', 'Category']]
          }[kind] || [['#fb-author', 'Posted by'], ['#fb-loc', 'Location']];

          var buttons = targetsByKind.map(function (t) {
            return '<button type="button" class="btn btn-sm" data-target="' + t[0] + '">Use as ' + esc(t[1]) + '</button>';
          }).join('');

          idOutput.innerHTML =
            '<div class="id-result id-result--ok">' +
              'Extracted ID: <code>' + esc(res.id) + '</code> (' + esc(res.source) + ')' +
              '<div class="id-actions">' + buttons + '</div>' +
            '</div>';

          idOutput.querySelectorAll('[data-target]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              container.querySelector(btn.dataset.target).value = res.id;
              var url = update();
              if (url) setPreview('Facebook · Custom (' + kind + ')', url);
            });
          });
          return;
        }

        idOutput.innerHTML =
          '<div class="id-result id-result--warn">' +
            '<strong>Vanity URL detected (<code>' + esc(res.slug) + '</code>):</strong> Browsers block cross-origin reads of Facebook pages (CORS), so client-side tools cannot resolve vanity usernames automatically. ' +
            'To grab the numeric ID in 10 seconds: <a href="' + esc(res.url) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">open the page</a>, press <code>Ctrl+U</code> (View Source), and search for <code>"userID"</code> or <code>"pageID"</code>.' +
          '</div>';
      }

      idExtractBtn.addEventListener('click', runIdExtract);
      idInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          runIdExtract();
        }
      });

      syncVisibility();
      update();
      return { update: update };
    }

    function mountOperatorDeep(container, card, moreBtn, pObj) {
      var plat = pObj.id;
      var minDate = B.PLATFORM_EARLIEST[plat];
      var isX = plat === 'x';
      var whenMode = 'any';

      var langOptions = LANGUAGES.map(function (pair) {
        return '<option value="' + esc(pair[0]) + '">' + esc(pair[1]) + '</option>';
      }).join('');

      container.innerHTML =
        '<p class="ptab-lede">' +
          (isX
            ? 'X native search operators filled in automatically (plus +1 day adjustment on until: so your end date is inclusive).'
            : 'Bluesky native search operators (uses mentions:, plus +1 day adjustment on until:; Bluesky does not support likes, media, or reply-hide operators).') +
        '</p>' +
        '<div class="drow">' +
          '<p class="dlab">When</p>' +
          '<div class="dbody">' +
            '<div class="seg-group" id="' + plat + '-when" role="radiogroup" aria-label="Date window">' +
              '<button type="button" class="seg-btn on" data-w="any" role="radio" aria-checked="true">Any time</button>' +
              '<button type="button" class="seg-btn" data-w="day" role="radio" aria-checked="false">One day</button>' +
              '<button type="button" class="seg-btn" data-w="range" role="radio" aria-checked="false">Between dates</button>' +
            '</div>' +
            '<div class="fields" id="' + plat + '-dates" hidden>' +
              '<label class="field" data-for="day">Day <input type="date" id="' + plat + '-day" min="' + minDate + '"></label>' +
              '<label class="field" data-for="range">From (optional) <input type="date" id="' + plat + '-from" min="' + minDate + '"></label>' +
              '<label class="field" data-for="range">Until (optional) <input type="date" id="' + plat + '-to" min="' + minDate + '"></label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="drow">' +
          '<p class="dlab">Who</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field">From account <input type="text" id="' + plat + '-acct" placeholder="@account"></label>' +
            (isX ? '<label class="field">Replies to <input type="text" id="x-reply" placeholder="@account"></label>' : '') +
            '<label class="field">Mentions <input type="text" id="' + plat + '-ment" placeholder="@account"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="drow">' +
          '<p class="dlab">What</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field">Language <select id="' + plat + '-lang">' + langOptions + '</select></label>' +
            '<label class="field">Exclude words <input type="text" id="' + plat + '-minus" placeholder="hoax rumor"></label>' +
            (isX ? '<label class="field">Min likes <input type="number" id="x-likes" min="0" placeholder="10"></label>' : '') +
            (isX ? '<label class="field">Media <select id="x-media"><option value="">Any post</option><option value="media">Photo or video</option><option value="images">Photos</option><option value="native_video">Videos</option></select></label>' : '') +
          '</div></div>' +
        '</div>' +
        '<div class="dactions">' +
          '<div class="check-row">' +
            '<label class="check-label"><input type="checkbox" id="' + plat + '-exact"> Exact phrase</label>' +
            (isX ? '<label class="check-label"><input type="checkbox" id="x-noreplies"> Hide replies</label>' : '') +
          '</div>' +
          '<a class="btn btn-primary" id="' + plat + '-go" href="#" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-disabled="true" style="height:38px">Search ' + esc(pObj.name) + '</a>' +
          '<button type="button" class="btn btn-sm" id="' + plat + '-copy" disabled>Copy URL</button>' +
          '<span class="dnote" id="' + plat + '-note">Enter a keyword at the top first</span>' +
        '</div>';

      var whenBtns = container.querySelectorAll('#' + plat + '-when button');
      var datesWrap = container.querySelector('#' + plat + '-dates');
      var goBtn = container.querySelector('#' + plat + '-go');
      var copyBtn = container.querySelector('#' + plat + '-copy');
      var noteEl = container.querySelector('#' + plat + '-note');

      function syncDates() {
        datesWrap.hidden = whenMode === 'any';
        datesWrap.querySelectorAll('[data-for]').forEach(function (lbl) {
          lbl.hidden = lbl.dataset.for !== whenMode;
        });
      }

      function computeSpan() {
        if (whenMode === 'day') {
          var d = container.querySelector('#' + plat + '-day').value;
          return d ? [d, d] : null;
        }
        if (whenMode === 'range') {
          var a = container.querySelector('#' + plat + '-from').value;
          var b = container.querySelector('#' + plat + '-to').value;
          return (a || b) && (!a || !b || a <= b) ? [a, b] : null;
        }
        return ['', ''];
      }

      function val(suffix) {
        var el = container.querySelector('#' + plat + '-' + suffix);
        return el ? el.value.trim() : '';
      }

      function checked(suffix) {
        var el = container.querySelector('#' + plat + '-' + suffix);
        return Boolean(el && el.checked);
      }

      function update() {
        var v = B.normalizeQuery(qInput.value);
        var sp = computeSpan();

        var modified = whenMode !== 'any' || Boolean(val('acct')) || Boolean(val('reply')) ||
          Boolean(val('ment')) || Boolean(val('lang')) || Boolean(val('minus')) ||
          Number(val('likes')) > 0 || Boolean(val('media')) || checked('exact') || checked('noreplies');

        card.classList.toggle('has-modified', modified);
        moreBtn.classList.toggle('modified', modified);

        var err = '';
        if (!v) err = 'Enter a keyword at the top first';
        else if (sp === null) err = whenMode === 'range' ? 'Pick at least one date, with From <= Until' : 'Pick a day';

        if (err) {
          goBtn.setAttribute('aria-disabled', 'true');
          goBtn.setAttribute('href', '#');
          copyBtn.disabled = true;
          noteEl.textContent = err;
          noteEl.className = 'dnote' + (v ? ' dnote--err' : '');
          return '';
        }

        var url = B.buildUrl(plat, v, 'custom', {
          from: sp[0],
          to: sp[1],
          acct: val('acct'),
          reply: val('reply'),
          ment: val('ment'),
          lang: val('lang'),
          minus: val('minus'),
          likes: val('likes'),
          media: val('media'),
          exact: checked('exact'),
          noreplies: checked('noreplies')
        }, B.localDay());

        goBtn.removeAttribute('aria-disabled');
        goBtn.setAttribute('href', url);
        copyBtn.disabled = false;
        noteEl.textContent = 'Opens ' + pObj.name + ' in a new tab';
        noteEl.className = 'dnote';
        return url;
      }

      whenBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          whenMode = b.dataset.w;
          whenBtns.forEach(function (x) {
            var on = x === b;
            x.classList.toggle('on', on);
            x.setAttribute('aria-checked', String(on));
          });
          syncDates();
          var url = update();
          if (url) setPreview(pObj.name + ' · Custom', url, { platformId: plat, platformName: pObj.name, preset: 'custom' });
        });
      });

      container.querySelectorAll('input, select').forEach(function (el) {
        el.addEventListener('input', function () {
          var url = update();
          if (url) setPreview(pObj.name + ' · Custom', url, { platformId: plat, platformName: pObj.name, preset: 'custom' });
        });
        el.addEventListener('change', function () {
          var url = update();
          if (url) setPreview(pObj.name + ' · Custom', url, { platformId: plat, platformName: pObj.name, preset: 'custom' });
        });
      });

      goBtn.addEventListener('click', function (e) {
        if (goBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
          if (!B.normalizeQuery(qInput.value)) qInput.focus();
          return;
        }
        recordLaunch(plat, pObj.name, 'custom', goBtn.href);
      });

      copyBtn.addEventListener('click', function () {
        var url = goBtn.getAttribute('href');
        if (!url || url === '#') return;
        copyText(url, function () {
          copyBtn.textContent = 'Copied';
          setTimeout(function () { copyBtn.textContent = 'Copy URL'; }, 1400);
        });
      });

      syncDates();
      update();
      return { update: update };
    }

    function mountFirstPost(container, pObj) {
      var plat = pObj.id;
      var earliest = B.PLATFORM_EARLIEST[plat];
      var today = B.localDay();
      var defaultLo = B.addDays(today, -365);
      if (defaultLo < earliest) defaultLo = earliest;

      container.innerHTML =
        '<p class="ptab-lede">Binary-search when a keyword or claim first appeared on ' + esc(pObj.name) + '. Each step opens the platform scoped strictly between <strong>Not before</strong> and the midpoint date so older unrelated posts outside your window are excluded.</p>' +
        '<div class="drow">' +
          '<p class="dlab">Window</p>' +
          '<div class="dbody"><div class="fields">' +
            '<label class="field">Not before <input type="date" id="' + plat + '-flo" min="' + earliest + '" max="' + today + '" value="' + defaultLo + '"></label>' +
            '<label class="field">Seen on <input type="date" id="' + plat + '-fhi" min="' + earliest + '" max="' + today + '" value="' + today + '"></label>' +
            (plat !== 'facebook' ? '<label class="check-label"><input type="checkbox" id="' + plat + '-fexact"> Exact phrase</label>' : '') +
          '</div></div>' +
        '</div>' +
        '<div class="ff-box" id="' + plat + '-fbox" aria-live="polite"></div>';

      var loInput = container.querySelector('#' + plat + '-flo');
      var hiInput = container.querySelector('#' + plat + '-fhi');
      var exactInput = container.querySelector('#' + plat + '-fexact');
      var box = container.querySelector('#' + plat + '-fbox');

      var lo = loInput.value;
      var hi = hiInput.value;
      var log = [];
      var stack = [];
      var lastKeyword = B.normalizeQuery(qInput.value);
      var clampedNotice = '';

      function buildStepUrl(fromDay, toDay) {
        var v = B.normalizeQuery(qInput.value);
        if (!v) return '';
        return B.buildUrl(plat, v, 'custom', {
          from: fromDay,
          to: toDay,
          exact: Boolean(exactInput && exactInput.checked),
          kind: 'posts'
        }, today);
      }

      function reset() {
        clampedNotice = '';
        lo = loInput.value;
        hi = hiInput.value;
        if (lo && lo < earliest) {
          lo = earliest;
          loInput.value = earliest;
          clampedNotice = 'Start date clamped to ' + pObj.name + ' launch (' + earliest + ').';
        }
        if (hi && hi < earliest) {
          hi = earliest;
          hiInput.value = earliest;
          clampedNotice = 'End date clamped to ' + pObj.name + ' launch (' + earliest + ').';
        }
        log = [];
        stack = [];
        draw();
      }

      function draw() {
        var v = B.normalizeQuery(qInput.value);
        if (!v) {
          box.innerHTML = '<p class="ff-sub">Enter a keyword at the top first to begin First-Post binary search.</p>';
          return;
        }
        if (!lo || !hi || lo > hi) {
          box.innerHTML = '<p class="ff-sub" style="color:var(--danger)">Pick a valid date window where Not before is on or before Seen on' +
            (clampedNotice ? ' (' + esc(clampedNotice) + ')' : '.') + '</p>';
          return;
        }

        var winStart = loInput.value < earliest ? earliest : loInput.value;
        var winEnd = hiInput.value;
        var total = Math.max(1, B.daysBetween(winStart, winEnd) + 1);
        var n = B.daysBetween(lo, hi) + 1;
        var leftPct = Math.max(0, B.daysBetween(winStart, lo) / total * 100);
        var widthPct = Math.min(100 - leftPct, Math.max(1.5, n / total * 100));
        var barHtml = '<div class="ff-bar"><i style="left:' + leftPct.toFixed(2) + '%;width:' + widthPct.toFixed(2) + '%"></i></div>';
        var logHtml = log.length
          ? '<ul class="ff-log">' + log.map(function (entry) { return '<li>' + esc(entry) + '</li>'; }).join('') + '</ul>'
          : '';
        var clampHtml = clampedNotice ? '<p class="ff-sub" style="color:var(--warn);margin-top:4px">' + esc(clampedNotice) + '</p>' : '';

        if (lo === hi) {
          var finalUrl = buildStepUrl(lo, lo);
          box.innerHTML =
            '<p class="ff-headline">Earliest day in window: <b>' + esc(prettyDate(lo)) + '</b></p>' +
            '<p class="ff-sub">Open this single-day query and scroll to the bottom for the oldest post of the day.</p>' +
            clampHtml + barHtml +
            '<div class="ff-controls">' +
              '<a class="btn btn-primary" id="' + plat + '-ff-open" style="height:36px" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="' + esc(finalUrl) + '">Open ' + esc(prettyDate(lo)) + ' on ' + esc(pObj.name) + '</a>' +
              (stack.length ? '<button type="button" class="btn btn-sm" data-undo>Undo last step</button>' : '') +
              '<button type="button" class="btn btn-sm" data-reset>Start again</button>' +
            '</div>' + logHtml;

          box.querySelector('#' + plat + '-ff-open').addEventListener('click', function () {
            recordLaunch(plat, pObj.name, 'first-post:' + lo, finalUrl);
          });
          if (box.querySelector('[data-undo]')) {
            box.querySelector('[data-undo]').addEventListener('click', function () {
              var prev = stack.pop();
              lo = prev.lo; hi = prev.hi; log.pop();
              draw();
            });
          }
          box.querySelector('[data-reset]').addEventListener('click', reset);
          setPreview(pObj.name + ' · First-Post (' + lo + ')', finalUrl, { platformId: plat, platformName: pObj.name, preset: 'first-post:' + lo });
          return;
        }

        var mid = B.addDays(lo, Math.floor(B.daysBetween(lo, hi) / 2));
        var stepUrl = buildStepUrl(lo, mid);
        var estSteps = Math.max(1, Math.ceil(Math.log2(n)));

        box.innerHTML =
          '<p class="ff-headline">Window: <b>' + esc(prettyDate(lo)) + '</b> to <b>' + esc(prettyDate(hi)) + '</b></p>' +
          '<p class="ff-sub">' + n + ' days left &middot; about ' + estSteps + ' step' + (estSteps === 1 ? '' : 's') + ' remaining</p>' +
          clampHtml + barHtml +
          '<div class="ff-controls">' +
            '<a class="btn btn-primary" id="' + plat + '-ff-step" style="height:36px" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="' + esc(stepUrl) + '">1. Check ' + esc(prettyDate(lo)) + ' – ' + esc(prettyDate(mid)) + '</a>' +
            '<span class="dnote">2. Result:</span>' +
            '<button type="button" class="btn btn-sm" data-yes>Posts found</button>' +
            '<button type="button" class="btn btn-sm" data-no>Nothing</button>' +
            (stack.length ? '<button type="button" class="btn btn-sm" data-undo>Undo</button>' : '') +
            (stack.length ? '<button type="button" class="btn btn-sm" data-reset>Reset</button>' : '') +
          '</div>' + logHtml;

        box.querySelector('#' + plat + '-ff-step').addEventListener('click', function () {
          recordLaunch(plat, pObj.name, 'first-post:' + lo + '..' + mid, stepUrl);
        });
        box.querySelector('[data-yes]').addEventListener('click', function () {
          stack.push({ lo: lo, hi: hi });
          log.push(prettyDate(lo) + ' – ' + prettyDate(mid) + ': posts found');
          hi = mid;
          draw();
        });
        box.querySelector('[data-no]').addEventListener('click', function () {
          stack.push({ lo: lo, hi: hi });
          log.push(prettyDate(lo) + ' – ' + prettyDate(mid) + ': nothing');
          lo = B.addDays(mid, 1);
          draw();
        });
        if (box.querySelector('[data-undo]')) {
          box.querySelector('[data-undo]').addEventListener('click', function () {
            var prev = stack.pop();
            lo = prev.lo; hi = prev.hi; log.pop();
            draw();
          });
        }
        if (box.querySelector('[data-reset]')) {
          box.querySelector('[data-reset]').addEventListener('click', reset);
        }
      }

      loInput.addEventListener('change', reset);
      hiInput.addEventListener('change', reset);
      if (exactInput) exactInput.addEventListener('change', draw);

      draw();
      return {
        onQueryChange: function () {
          var nextKeyword = B.normalizeQuery(qInput.value);
          if (nextKeyword !== lastKeyword) {
            lastKeyword = nextKeyword;
            reset();
          } else {
            draw();
          }
        }
      };
    }

    function updateAllCards() {
      var v = B.normalizeQuery(qInput.value);
      var today = B.localDay();
      qClear.hidden = !qInput.value.length;
      grid.classList.toggle('ready', Boolean(v));

      var firstActiveUrl = '';
      var firstActiveMeta = null;

      grid.querySelectorAll('.pbtn').forEach(function (a) {
        if (!v) {
          a.setAttribute('href', '#');
          a.setAttribute('aria-disabled', 'true');
          return;
        }
        var url = B.buildUrl(a.dataset.p, v, a.dataset.f, {}, today);
        a.removeAttribute('aria-disabled');
        a.setAttribute('href', url);
        if (!firstActiveUrl && !a.closest('.pcard').hidden) {
          firstActiveUrl = url;
          firstActiveMeta = {
            label: a.dataset.pname + ' · ' + a.dataset.flabel,
            platformId: a.dataset.p,
            platformName: a.dataset.pname,
            preset: a.dataset.flabel
          };
        }
      });

      refreshDoneMarks();
      deepControllers.forEach(function (c) { c.update(); });
      finderControllers.forEach(function (f) { f.onQueryChange(); });

      if (!v) {
        setPreview('', '');
      } else if (firstActiveUrl) {
        setPreview(firstActiveMeta.label, firstActiveUrl, firstActiveMeta);
      }
    }

    function applyTierFilter() {
      grid.querySelectorAll('.pcard').forEach(function (card) {
        card.hidden = activeTier !== 'all' && card.dataset.tier !== activeTier;
      });
      updateAllCards();
    }

    function renderWatchlist() {
      var items = S.getWatchlist();
      $('nav-watch-count').textContent = String(items.length);
      var panel = $('watchlist-panel');
      if (!items.length) {
        panel.innerHTML =
          '<div class="empty-state"><strong>No saved keywords yet.</strong> Type a term in the search bar above and click <em>Save to watchlist</em> to keep daily one-click checks across every platform in your browser.</div>';
        return;
      }

      var ul = document.createElement('ul');
      ul.className = 'watch-list';
      items.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'watch-item';
        li.innerHTML =
          '<div class="watch-top">' +
            '<button type="button" class="watch-kw" data-load-kw="' + esc(item.q) + '">' + esc(item.q) + '</button>' +
            '<div class="search-action-group">' +
              '<button type="button" class="btn btn-sm" data-toggle-links>Daily links (' + B.PLATFORMS.length + ')</button>' +
              '<button type="button" class="btn btn-sm" data-remove-watch="' + esc(item.id) + '">Remove</button>' +
            '</div>' +
          '</div>' +
          '<div class="watch-links" hidden></div>';

        li.querySelector('[data-load-kw]').addEventListener('click', function () {
          qInput.value = item.q;
          updateAllCards();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          qInput.focus();
        });

        li.querySelector('[data-remove-watch]').addEventListener('click', function () {
          S.removeFromWatchlist(item.id);
          renderWatchlist();
        });

        var toggleBtn = li.querySelector('[data-toggle-links]');
        var linksBox = li.querySelector('.watch-links');
        toggleBtn.addEventListener('click', function () {
          var open = linksBox.hidden;
          if (open && !linksBox.childElementCount) {
            var links = B.morningCheckLinks(item.q, B.localDay());
            linksBox.innerHTML = links.map(function (lnk) {
              return '<a class="watch-link" href="' + esc(lnk.url) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">' +
                esc(lnk.platformName) + ' <span style="color:var(--ink-muted);font-weight:500">' + esc(lnk.presetLabel) + '</span></a>';
            }).join('');
          }
          linksBox.hidden = !open;
          toggleBtn.textContent = open ? 'Hide links' : 'Daily links (' + B.PLATFORMS.length + ')';
        });

        ul.appendChild(li);
      });
      panel.innerHTML = '';
      panel.appendChild(ul);
    }

    function renderHistory() {
      var items = S.getHistory();
      $('nav-hist-count').textContent = String(items.length);
      var panel = $('history-panel');
      if (!items.length) {
        panel.innerHTML =
          '<div class="empty-state"><strong>No search history recorded yet.</strong> When you open a platform link above, it is saved locally here so you can reload keywords or export a CSV log for your notes.</div>';
        return;
      }

      var rowsHtml = items.slice(0, 60).map(function (r) {
        var whenStr = new Date(r.ts).toLocaleString('en-GB', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        return '<tr>' +
          '<td class="mono">' + esc(whenStr) + '</td>' +
          '<td><button type="button" class="watch-kw" style="font-size:13.5px" data-hist-kw="' + esc(r.q) + '">' + esc(r.q) + '</button></td>' +
          '<td>' + esc(r.platformName) + ' <span class="mono">' + esc(r.preset) + '</span></td>' +
          '<td><a class="btn btn-sm" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Re-open</a></td>' +
          '</tr>';
      }).join('');

      panel.innerHTML =
        '<div class="hist-wrap"><table class="hist-table">' +
          '<thead><tr><th>When</th><th>Keyword</th><th>Platform &amp; filter</th><th>Link</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>';

      panel.querySelectorAll('[data-hist-kw]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          qInput.value = btn.dataset.histKw;
          updateAllCards();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          qInput.focus();
        });
      });
    }

    /* Wire up grid & global controls */
    renderGrid();
    initDeepCards();

    grid.addEventListener('click', function (e) {
      var a = e.target.closest('.pbtn');
      if (!a) return;
      var v = B.normalizeQuery(qInput.value);
      if (!v || a.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        showFeedback('Enter a keyword first to build links for every platform.', 'warn');
        qInput.focus();
        return;
      }
      recordLaunch(a.dataset.p, a.dataset.pname, a.dataset.flabel, a.href);
    });

    grid.addEventListener('mouseover', function (e) {
      var a = e.target.closest('.pbtn');
      if (!a || a.getAttribute('aria-disabled') === 'true') return;
      setPreview(a.dataset.pname + ' · ' + a.dataset.flabel, a.href, {
        platformId: a.dataset.p,
        platformName: a.dataset.pname,
        preset: a.dataset.flabel
      });
    });

    grid.addEventListener('focusin', function (e) {
      var a = e.target.closest('.pbtn');
      if (!a || a.getAttribute('aria-disabled') === 'true') return;
      setPreview(a.dataset.pname + ' · ' + a.dataset.flabel, a.href, {
        platformId: a.dataset.p,
        platformName: a.dataset.pname,
        preset: a.dataset.flabel
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault();
          qInput.focus();
        }
      }
    });

    qInput.addEventListener('input', function () {
      showFeedback('');
      updateAllCards();
    });

    qClear.addEventListener('click', function () {
      qInput.value = '';
      showFeedback('');
      updateAllCards();
      qInput.focus();
    });

    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      updateAllCards();
      var v = B.normalizeQuery(qInput.value);
      if (!v) {
        showFeedback('Enter a keyword, phrase, or hashtag first.', 'warn');
        qInput.focus();
        return;
      }
      showFeedback('Links ready on all ' + B.PLATFORMS.length + ' platforms for "' + v + '".', 'ok');
      var firstBtn = grid.querySelector('.pcard:not([hidden]) .pbtn:not([aria-disabled="true"])');
      if (firstBtn) firstBtn.focus();
    });

    $('btn-save-watch').addEventListener('click', function () {
      var v = B.normalizeQuery(qInput.value);
      if (!v) {
        showFeedback('Type a keyword first before saving to watchlist.', 'warn');
        qInput.focus();
        return;
      }
      var res = S.addToWatchlist(v);
      renderWatchlist();
      showFeedback(res.already ? '"' + v + '" is already in your watchlist.' : 'Saved "' + v + '" to your local watchlist.', 'ok');
    });

    $('btn-copy-share').addEventListener('click', function () {
      var v = B.normalizeQuery(qInput.value);
      if (!v) {
        showFeedback('Type a keyword first to copy a shareable link.', 'warn');
        qInput.focus();
        return;
      }
      var shareUrl = location.href.split('#')[0] + '#q=' + encodeURIComponent(v);
      copyText(shareUrl, function () {
        showFeedback('Shareable link copied to clipboard.', 'ok');
      });
    });

    previewCopy.addEventListener('click', function () {
      if (!currentPreview.url) return;
      copyText(currentPreview.url, function () {
        previewCopy.textContent = 'Copied';
        setTimeout(function () { previewCopy.textContent = 'Copy URL'; }, 1400);
      });
    });

    previewOpen.addEventListener('click', function (e) {
      if (previewOpen.getAttribute('aria-disabled') === 'true' || !currentPreview.url) {
        e.preventDefault();
        return;
      }
      if (currentPreview.platformId) {
        recordLaunch(currentPreview.platformId, currentPreview.platformName, currentPreview.preset || 'preview', currentPreview.url);
      }
    });

    tierTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeTier = tab.dataset.tier;
        tierTabs.forEach(function (x) {
          var on = x === tab;
          x.classList.toggle('on', on);
          x.setAttribute('aria-selected', String(on));
        });
        applyTierFilter();
      });
    });

    $('btn-export-watch').addEventListener('click', function () {
      var items = S.getWatchlist();
      var blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'posttrace-watchlist-' + B.localDay() + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    $('import-watch-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '[]'));
          if (Array.isArray(parsed)) {
            parsed.forEach(function (row) {
              var kw = typeof row === 'string' ? row : (row && row.q);
              if (kw) S.addToWatchlist(kw);
            });
            renderWatchlist();
            showFeedback('Watchlist JSON imported.', 'ok');
          }
        } catch (err) {
          showFeedback('Could not parse watchlist JSON file.', 'warn');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });

    $('btn-clear-watch').addEventListener('click', function () {
      S.clearWatchlist();
      renderWatchlist();
    });

    $('btn-export-csv').addEventListener('click', function () {
      var items = S.getHistory();
      if (!items.length) {
        showFeedback('No local search history to export yet.', 'warn');
        return;
      }
      var csv = S.historyToCsv(items);
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'posttrace-history-' + B.localDay() + '.csv';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    $('btn-clear-hist').addEventListener('click', function () {
      S.clearHistory();
      renderHistory();
    });

    updateAllCards();
    renderWatchlist();
    renderHistory();

    if (initialOpen) {
      var targetCard = grid.querySelector('.pcard.deep[data-p="' + initialOpen.plat + '"]');
      if (targetCard) {
        var mBtn = targetCard.querySelector('.pmore');
        if (mBtn) mBtn.click();
        var tBtn = targetCard.querySelector('.ptab-btn[data-tab="' + initialOpen.tab + '"]');
        if (tBtn) tBtn.click();
      }
    }
  }

  init();
})();
