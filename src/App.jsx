import { useState, useEffect, useCallback } from "react";

const FIFA_BLUE = "#003087";
const FIFA_GOLD = "#C8A84B";

const CHANNEL_URLS = {
  "ITV1":       "https://www.itv.com/watch/live/itv1",
  "ITV4":       "https://www.itv.com/watch/live/itv4",
  "ITV":        "https://www.itv.com/watch",
  "ITV1 / STV": "https://www.itv.com/watch/live/itv1",
  "BBC One":    "https://www.bbc.co.uk/iplayer/live/bbcone",
  "BBC Two":    "https://www.bbc.co.uk/iplayer/live/bbctwo",
  "BBC":        "https://www.bbc.co.uk/iplayer/live/bbcone",
  "BBC & ITV":  "https://www.bbc.co.uk/iplayer/live/bbcone",
  "BBC or ITV": "https://www.bbc.co.uk/sport/football/world-cup",
  "STV":        "https://player.stv.tv/live",
};

const CHANNEL_COLORS = {
  "ITV1":       { bg: "#003C8F", text: "#fff", label: "ITV1" },
  "ITV4":       { bg: "#003C8F", text: "#fff", label: "ITV4" },
  "ITV":        { bg: "#003C8F", text: "#fff", label: "ITV" },
  "ITV1 / STV": { bg: "#003C8F", text: "#fff", label: "ITV / STV" },
  "BBC One":    { bg: "#B5121B", text: "#fff", label: "BBC One" },
  "BBC Two":    { bg: "#B5121B", text: "#fff", label: "BBC Two" },
  "BBC":        { bg: "#B5121B", text: "#fff", label: "BBC" },
  "BBC & ITV":  { bg: "#5A0080", text: "#fff", label: "BBC & ITV" },
  "BBC or ITV": { bg: "#444",   text: "#fff", label: "BBC / ITV" },
  "STV":        { bg: "#003C8F", text: "#fff", label: "STV" },
};

const FLAG_EMOJIS = {
  "Mexico": "🇲🇽", "South Africa": "🇿🇦", "South Korea": "🇰🇷", "Czechia": "🇨🇿",
  "Canada": "🇨🇦", "Bosnia and Herzegovina": "🇧🇦", "Qatar": "🇶🇦", "Switzerland": "🇨🇭",
  "Brazil": "🇧🇷", "Morocco": "🇲🇦", "Haiti": "🇭🇹", "Scotland": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
  "USA": "🇺🇸", "Paraguay": "🇵🇾", "Australia": "🇦🇺", "Turkiye": "🇹🇷",
  "Germany": "🇩🇪", "Curacao": "🇨🇼", "Ivory Coast": "🇨🇮", "Ecuador": "🇪🇨",
  "Netherlands": "🇳🇱", "Japan": "🇯🇵", "Sweden": "🇸🇪", "Tunisia": "🇹🇳",
  "Belgium": "🇧🇪", "Egypt": "🇪🇬", "Iran": "🇮🇷", "New Zealand": "🇳🇿",
  "Spain": "🇪🇸", "Cape Verde": "🇨🇻", "Saudi Arabia": "🇸🇦", "Uruguay": "🇺🇾",
  "France": "🇫🇷", "Senegal": "🇸🇳", "Iraq": "🇮🇶", "Norway": "🇳🇴",
  "Austria": "🇦🇹", "Jordan": "🇯🇴", "Argentina": "🇦🇷", "Algeria": "🇩🇿",
  "Portugal": "🇵🇹", "DR Congo": "🇨🇩", "Uzbekistan": "🇺🇿", "Colombia": "🇨🇴",
  "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "Croatia": "🇭🇷", "Ghana": "🇬🇭", "Panama": "🇵🇦",
};

const getFlag = n => FLAG_EMOJIS[n] || "🏳️";

// Name normalisation — API names may differ slightly from our fixture list
const NORMALISE = {
  "Bosnia-Herzegovina": "Bosnia and Herzegovina",
  "Bosnia & Herzegovina": "Bosnia and Herzegovina",
  "Curaçao": "Curacao",
  "Türkiye": "Turkiye",
  "Turkey": "Turkiye",
  "Côte d'Ivoire": "Ivory Coast",
  "Korea Republic": "South Korea",
  "Republic of Korea": "South Korea",
  "United States": "USA",
  "United States of America": "USA",
  "Congo DR": "DR Congo",
  "New Caledonia": "New Caledonia",
};
const norm = n => NORMALISE[n] || n;

const FILTERS = [
  { id: "ALL",         flag: "🌍",  label: "All Matches" },
  { id: "England",     flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", label: "England" },
  { id: "Scotland",    flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", label: "Scotland" },
  { id: "Germany",     flag: "🇩🇪",  label: "Germany" },
  { id: "France",      flag: "🇫🇷",  label: "France" },
  { id: "Spain",       flag: "🇪🇸",  label: "Spain" },
  { id: "Netherlands", flag: "🇳🇱",  label: "Netherlands" },
  { id: "Portugal",    flag: "🇵🇹",  label: "Portugal" },
  { id: "KNOCKOUT",    flag: "🏆",  label: "Knockout only" },
];

const KNOCKOUT_GROUPS = ["R32","R16","QF","SF","3PO","FINAL"];
const isKnockout = g => KNOCKOUT_GROUPS.includes(g);

const GROUP_LABELS = {
  A:"Group A",B:"Group B",C:"Group C",D:"Group D",E:"Group E",F:"Group F",
  G:"Group G",H:"Group H",I:"Group I",J:"Group J",K:"Group K",L:"Group L",
  R32:"Round of 32",R16:"Round of 16",QF:"Quarter-Final",
  SF:"Semi-Final","3PO":"3rd Place",FINAL:"THE FINAL",
};

const ROUND_COLORS = {
  R32:"#1a5276",R16:"#154360",QF:"#7d3c98",SF:"#922b21","3PO":"#555",FINAL:"#8B6914",
};

const ALL_FIXTURES = [
  { id:1,  date:"2026-06-11",bst:"20:00",home:"Mexico",            away:"South Africa",          group:"A",   venue:"Mexico City",   tv:"ITV",        notes:"Opening match of the tournament. Estadio Azteca." },
  { id:2,  date:"2026-06-12",bst:"03:00",home:"South Korea",       away:"Czechia",               group:"A",   venue:"Guadalajara",   tv:"BBC or ITV", notes:"Late-night UK kick-off from Mexico." },
  { id:3,  date:"2026-06-12",bst:"20:00",home:"Canada",            away:"Bosnia and Herzegovina",group:"B",   venue:"Toronto",       tv:"BBC",        notes:"Canada's World Cup opener on home soil." },
  { id:4,  date:"2026-06-13",bst:"02:00",home:"USA",               away:"Paraguay",              group:"D",   venue:"Los Angeles",   tv:"BBC",        notes:"USA open at SoFi Stadium." },
  { id:5,  date:"2026-06-13",bst:"05:00",home:"Australia",         away:"Turkiye",               group:"D",   venue:"Vancouver",     tv:"BBC or ITV", notes:"Early-hours UK kick-off." },
  { id:6,  date:"2026-06-13",bst:"20:00",home:"Qatar",             away:"Switzerland",           group:"B",   venue:"San Francisco", tv:"BBC or ITV", notes:"Qatar face Switzerland." },
  { id:7,  date:"2026-06-13",bst:"23:00",home:"Brazil",            away:"Morocco",               group:"C",   venue:"New York NJ",   tv:"BBC or ITV", notes:"MetLife Stadium. Two of the tournament favourites." },
  { id:8,  date:"2026-06-14",bst:"02:00",home:"Haiti",             away:"Scotland",              group:"C",   venue:"Boston",        tv:"BBC",        notes:"Scotland's tournament opener — early hours in the UK." },
  { id:9,  date:"2026-06-14",bst:"18:00",home:"Germany",           away:"Curacao",               group:"E",   venue:"Houston",       tv:"BBC or ITV", notes:"Germany begin their campaign." },
  { id:10, date:"2026-06-14",bst:"21:00",home:"Netherlands",       away:"Japan",                 group:"F",   venue:"Dallas",        tv:"BBC or ITV", notes:"Netherlands open their tournament." },
  { id:11, date:"2026-06-15",bst:"00:00",home:"Ivory Coast",       away:"Ecuador",               group:"E",   venue:"Philadelphia",  tv:"BBC or ITV", notes:"" },
  { id:12, date:"2026-06-15",bst:"03:00",home:"Sweden",            away:"Tunisia",               group:"F",   venue:"Monterrey",     tv:"BBC or ITV", notes:"" },
  { id:13, date:"2026-06-15",bst:"17:00",home:"Spain",             away:"Cape Verde",            group:"H",   venue:"Atlanta",       tv:"BBC or ITV", notes:"Spain begin as one of the pre-tournament favourites." },
  { id:14, date:"2026-06-15",bst:"20:00",home:"Belgium",           away:"Egypt",                 group:"G",   venue:"Seattle",       tv:"BBC or ITV", notes:"" },
  { id:15, date:"2026-06-15",bst:"23:00",home:"Saudi Arabia",      away:"Uruguay",               group:"H",   venue:"Miami",         tv:"BBC or ITV", notes:"" },
  { id:16, date:"2026-06-16",bst:"02:00",home:"Iran",              away:"New Zealand",           group:"G",   venue:"Los Angeles",   tv:"BBC or ITV", notes:"" },
  { id:17, date:"2026-06-16",bst:"05:00",home:"Austria",           away:"Jordan",                group:"J",   venue:"San Francisco", tv:"BBC or ITV", notes:"" },
  { id:18, date:"2026-06-16",bst:"20:00",home:"France",            away:"Senegal",               group:"I",   venue:"New York NJ",   tv:"BBC or ITV", notes:"France open at MetLife Stadium." },
  { id:19, date:"2026-06-16",bst:"23:00",home:"Iraq",              away:"Norway",                group:"I",   venue:"Boston",        tv:"BBC or ITV", notes:"" },
  { id:20, date:"2026-06-17",bst:"02:00",home:"Argentina",         away:"Algeria",               group:"J",   venue:"Kansas City",   tv:"BBC or ITV", notes:"Defending champions Argentina in action." },
  { id:21, date:"2026-06-17",bst:"18:00",home:"Portugal",          away:"DR Congo",              group:"K",   venue:"Houston",       tv:"BBC or ITV", notes:"Portugal open their campaign." },
  { id:22, date:"2026-06-17",bst:"21:00",home:"England",           away:"Croatia",               group:"L",   venue:"Dallas",        tv:"ITV1",       notes:"England's opener — AT&T Stadium, Dallas. ITV1 confirmed." },
  { id:23, date:"2026-06-18",bst:"00:00",home:"Ghana",             away:"Panama",                group:"L",   venue:"Toronto",       tv:"BBC or ITV", notes:"" },
  { id:24, date:"2026-06-18",bst:"03:00",home:"Uzbekistan",        away:"Colombia",              group:"K",   venue:"Mexico City",   tv:"BBC or ITV", notes:"" },
  { id:25, date:"2026-06-18",bst:"17:00",home:"Czechia",           away:"South Africa",          group:"A",   venue:"Atlanta",       tv:"BBC or ITV", notes:"" },
  { id:26, date:"2026-06-18",bst:"20:00",home:"Switzerland",       away:"Bosnia and Herzegovina",group:"B",   venue:"Los Angeles",   tv:"BBC or ITV", notes:"" },
  { id:27, date:"2026-06-18",bst:"23:00",home:"Canada",            away:"Qatar",                 group:"B",   venue:"Vancouver",     tv:"BBC or ITV", notes:"" },
  { id:28, date:"2026-06-19",bst:"02:00",home:"Mexico",            away:"South Korea",           group:"A",   venue:"Guadalajara",   tv:"BBC or ITV", notes:"" },
  { id:29, date:"2026-06-19",bst:"20:00",home:"USA",               away:"Australia",             group:"D",   venue:"Seattle",       tv:"BBC or ITV", notes:"" },
  { id:30, date:"2026-06-19",bst:"23:00",home:"Scotland",          away:"Morocco",               group:"C",   venue:"Boston",        tv:"ITV1 / STV", notes:"On STV for Scottish viewers. ITV1 in England/Wales." },
  { id:31, date:"2026-06-20",bst:"01:30",home:"Brazil",            away:"Haiti",                 group:"C",   venue:"Philadelphia",  tv:"BBC or ITV", notes:"" },
  { id:32, date:"2026-06-20",bst:"04:00",home:"Turkiye",           away:"Paraguay",              group:"D",   venue:"San Francisco", tv:"BBC or ITV", notes:"" },
  { id:33, date:"2026-06-20",bst:"05:00",home:"Tunisia",           away:"Japan",                 group:"F",   venue:"Monterrey",     tv:"BBC or ITV", notes:"" },
  { id:34, date:"2026-06-20",bst:"18:00",home:"Netherlands",       away:"Sweden",                group:"F",   venue:"Houston",       tv:"BBC or ITV", notes:"" },
  { id:35, date:"2026-06-20",bst:"21:00",home:"Germany",           away:"Ivory Coast",           group:"E",   venue:"Toronto",       tv:"BBC or ITV", notes:"" },
  { id:36, date:"2026-06-21",bst:"01:00",home:"Ecuador",           away:"Curacao",               group:"E",   venue:"Kansas City",   tv:"BBC or ITV", notes:"" },
  { id:37, date:"2026-06-21",bst:"17:00",home:"Spain",             away:"Saudi Arabia",          group:"H",   venue:"Atlanta",       tv:"BBC or ITV", notes:"" },
  { id:38, date:"2026-06-21",bst:"20:00",home:"Belgium",           away:"Iran",                  group:"G",   venue:"Los Angeles",   tv:"BBC or ITV", notes:"" },
  { id:39, date:"2026-06-21",bst:"23:00",home:"Uruguay",           away:"Cape Verde",            group:"H",   venue:"Miami",         tv:"BBC or ITV", notes:"" },
  { id:40, date:"2026-06-22",bst:"02:00",home:"New Zealand",       away:"Egypt",                 group:"G",   venue:"Vancouver",     tv:"BBC or ITV", notes:"" },
  { id:41, date:"2026-06-22",bst:"06:00",home:"Argentina",         away:"Austria",               group:"J",   venue:"Dallas",        tv:"BBC or ITV", notes:"" },
  { id:42, date:"2026-06-22",bst:"22:00",home:"France",            away:"Iraq",                  group:"I",   venue:"Philadelphia",  tv:"BBC or ITV", notes:"" },
  { id:43, date:"2026-06-23",bst:"01:00",home:"Norway",            away:"Senegal",               group:"I",   venue:"New York NJ",   tv:"BBC or ITV", notes:"" },
  { id:44, date:"2026-06-23",bst:"04:00",home:"Jordan",            away:"Algeria",               group:"J",   venue:"San Francisco", tv:"BBC or ITV", notes:"" },
  { id:45, date:"2026-06-23",bst:"18:00",home:"Portugal",          away:"Uzbekistan",            group:"K",   venue:"Houston",       tv:"BBC or ITV", notes:"" },
  { id:46, date:"2026-06-23",bst:"21:00",home:"England",           away:"Ghana",                 group:"L",   venue:"Boston",        tv:"BBC One",    notes:"England's second group game — BBC One confirmed." },
  { id:47, date:"2026-06-24",bst:"00:00",home:"Panama",            away:"Croatia",               group:"L",   venue:"Toronto",       tv:"BBC or ITV", notes:"" },
  { id:48, date:"2026-06-24",bst:"03:00",home:"Colombia",          away:"DR Congo",              group:"K",   venue:"Guadalajara",   tv:"BBC or ITV", notes:"" },
  { id:49, date:"2026-06-24",bst:"20:00",home:"Switzerland",       away:"Canada",                group:"B",   venue:"Vancouver",     tv:"BBC or ITV", notes:"" },
  { id:50, date:"2026-06-24",bst:"20:00",home:"Bosnia and Herzegovina",away:"Qatar",             group:"B",   venue:"Seattle",       tv:"BBC or ITV", notes:"" },
  { id:51, date:"2026-06-24",bst:"23:00",home:"Scotland",          away:"Brazil",                group:"C",   venue:"Miami",         tv:"BBC",        notes:"Scotland must beat Brazil to stay alive — on BBC." },
  { id:52, date:"2026-06-24",bst:"23:00",home:"Morocco",           away:"Haiti",                 group:"C",   venue:"Atlanta",       tv:"BBC or ITV", notes:"" },
  { id:53, date:"2026-06-25",bst:"02:00",home:"Czechia",           away:"Mexico",                group:"A",   venue:"Mexico City",   tv:"BBC or ITV", notes:"" },
  { id:54, date:"2026-06-25",bst:"02:00",home:"South Africa",      away:"South Korea",           group:"A",   venue:"Monterrey",     tv:"BBC or ITV", notes:"" },
  { id:55, date:"2026-06-25",bst:"21:00",home:"Ecuador",           away:"Germany",               group:"E",   venue:"New York NJ",   tv:"BBC or ITV", notes:"" },
  { id:56, date:"2026-06-25",bst:"21:00",home:"Curacao",           away:"Ivory Coast",           group:"E",   venue:"Philadelphia",  tv:"BBC or ITV", notes:"" },
  { id:57, date:"2026-06-26",bst:"00:00",home:"Japan",             away:"Sweden",                group:"F",   venue:"Dallas",        tv:"BBC or ITV", notes:"" },
  { id:58, date:"2026-06-26",bst:"00:00",home:"Tunisia",           away:"Netherlands",           group:"F",   venue:"Kansas City",   tv:"BBC or ITV", notes:"" },
  { id:59, date:"2026-06-26",bst:"03:00",home:"Turkiye",           away:"USA",                   group:"D",   venue:"Los Angeles",   tv:"BBC or ITV", notes:"" },
  { id:60, date:"2026-06-26",bst:"03:00",home:"Paraguay",          away:"Australia",             group:"D",   venue:"San Francisco", tv:"BBC or ITV", notes:"" },
  { id:61, date:"2026-06-26",bst:"20:00",home:"Norway",            away:"France",                group:"I",   venue:"Boston",        tv:"BBC or ITV", notes:"" },
  { id:62, date:"2026-06-26",bst:"20:00",home:"Senegal",           away:"Iraq",                  group:"I",   venue:"Toronto",       tv:"BBC or ITV", notes:"" },
  { id:63, date:"2026-06-27",bst:"01:00",home:"Cape Verde",        away:"Saudi Arabia",          group:"H",   venue:"Houston",       tv:"BBC or ITV", notes:"" },
  { id:64, date:"2026-06-27",bst:"01:00",home:"Uruguay",           away:"Spain",                 group:"H",   venue:"Guadalajara",   tv:"BBC or ITV", notes:"" },
  { id:65, date:"2026-06-27",bst:"04:00",home:"Egypt",             away:"Iran",                  group:"G",   venue:"Seattle",       tv:"BBC or ITV", notes:"" },
  { id:66, date:"2026-06-27",bst:"04:00",home:"New Zealand",       away:"Belgium",               group:"G",   venue:"Vancouver",     tv:"BBC or ITV", notes:"" },
  { id:67, date:"2026-06-27",bst:"22:00",home:"Panama",            away:"England",               group:"L",   venue:"New York NJ",   tv:"ITV1",       notes:"England's final group game. ITV1 confirmed." },
  { id:68, date:"2026-06-27",bst:"22:00",home:"Croatia",           away:"Ghana",                 group:"L",   venue:"Philadelphia",  tv:"BBC or ITV", notes:"" },
  { id:69, date:"2026-06-28",bst:"00:30",home:"Colombia",          away:"Portugal",              group:"K",   venue:"Miami",         tv:"BBC or ITV", notes:"" },
  { id:70, date:"2026-06-28",bst:"00:30",home:"DR Congo",          away:"Uzbekistan",            group:"K",   venue:"Atlanta",       tv:"BBC or ITV", notes:"" },
  { id:71, date:"2026-06-28",bst:"03:00",home:"Algeria",           away:"Austria",               group:"J",   venue:"Kansas City",   tv:"BBC or ITV", notes:"" },
  { id:72, date:"2026-06-28",bst:"03:00",home:"Jordan",            away:"Argentina",             group:"J",   venue:"Dallas",        tv:"BBC or ITV", notes:"" },
  { id:73, date:"2026-06-28",bst:"20:00",home:"Runner-up A",       away:"Runner-up B",           group:"R32", venue:"Los Angeles",   tv:"BBC or ITV", notes:"Round of 32 — teams confirmed after group stage." },
  { id:74, date:"2026-06-29",bst:"18:00",home:"Winner C",          away:"Runner-up F",           group:"R32", venue:"Houston",       tv:"BBC or ITV", notes:"Round of 32." },
  { id:75, date:"2026-06-29",bst:"21:30",home:"Winner E",          away:"3rd A/B/C/D/F",        group:"R32", venue:"Boston",        tv:"BBC or ITV", notes:"Round of 32." },
  { id:76, date:"2026-06-30",bst:"02:00",home:"Winner F",          away:"Runner-up C",           group:"R32", venue:"Monterrey",     tv:"BBC or ITV", notes:"Round of 32." },
  { id:77, date:"2026-06-30",bst:"18:00",home:"Runner-up E",       away:"Runner-up I",           group:"R32", venue:"Dallas",        tv:"BBC or ITV", notes:"Round of 32." },
  { id:78, date:"2026-06-30",bst:"22:00",home:"Winner I",          away:"3rd C/D/F/G/H",        group:"R32", venue:"New York NJ",   tv:"BBC or ITV", notes:"Round of 32." },
  { id:79, date:"2026-07-01",bst:"02:00",home:"Winner A",          away:"3rd C/E/F/H/I",        group:"R32", venue:"Mexico City",   tv:"BBC or ITV", notes:"Round of 32." },
  { id:80, date:"2026-07-01",bst:"17:00",home:"Winner L",          away:"3rd E/H/I/J/K",        group:"R32", venue:"Atlanta",       tv:"BBC or ITV", notes:"England's potential Round of 32 slot if they win Group L." },
  { id:81, date:"2026-07-01",bst:"21:00",home:"Winner G",          away:"3rd A/E/H/I/J",        group:"R32", venue:"Seattle",       tv:"BBC or ITV", notes:"Round of 32." },
  { id:82, date:"2026-07-02",bst:"01:00",home:"Winner D",          away:"3rd B/E/F/I/J",        group:"R32", venue:"San Francisco", tv:"BBC or ITV", notes:"Round of 32." },
  { id:83, date:"2026-07-02",bst:"20:00",home:"Winner H",          away:"Runner-up J",           group:"R32", venue:"Los Angeles",   tv:"BBC or ITV", notes:"Round of 32." },
  { id:84, date:"2026-07-03",bst:"00:00",home:"Runner-up K",       away:"Runner-up L",           group:"R32", venue:"Toronto",       tv:"BBC or ITV", notes:"Round of 32." },
  { id:85, date:"2026-07-03",bst:"04:00",home:"Winner B",          away:"3rd E/F/G/I/J",        group:"R32", venue:"Vancouver",     tv:"BBC or ITV", notes:"Round of 32." },
  { id:86, date:"2026-07-03",bst:"19:00",home:"Runner-up D",       away:"Runner-up G",           group:"R32", venue:"Dallas",        tv:"BBC or ITV", notes:"Round of 32." },
  { id:87, date:"2026-07-03",bst:"23:00",home:"Winner J",          away:"Runner-up H",           group:"R32", venue:"Miami",         tv:"BBC or ITV", notes:"Round of 32." },
  { id:88, date:"2026-07-04",bst:"02:30",home:"Winner K",          away:"3rd D/E/I/J/L",        group:"R32", venue:"Kansas City",   tv:"BBC or ITV", notes:"Round of 32." },
  { id:89, date:"2026-07-04",bst:"18:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Houston",       tv:"BBC or ITV", notes:"Round of 16." },
  { id:90, date:"2026-07-04",bst:"22:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Philadelphia",  tv:"BBC or ITV", notes:"Round of 16." },
  { id:91, date:"2026-07-05",bst:"21:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"New York NJ",   tv:"BBC or ITV", notes:"Round of 16." },
  { id:92, date:"2026-07-06",bst:"01:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Mexico City",   tv:"BBC or ITV", notes:"Round of 16." },
  { id:93, date:"2026-07-06",bst:"20:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Dallas",        tv:"BBC or ITV", notes:"Round of 16." },
  { id:94, date:"2026-07-07",bst:"01:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Seattle",       tv:"BBC or ITV", notes:"Round of 16." },
  { id:95, date:"2026-07-07",bst:"17:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Atlanta",       tv:"BBC or ITV", notes:"Round of 16." },
  { id:96, date:"2026-07-07",bst:"21:00",home:"R32 Winner",        away:"R32 Winner",            group:"R16", venue:"Vancouver",     tv:"BBC or ITV", notes:"Round of 16." },
  { id:97, date:"2026-07-09",bst:"21:00",home:"QF Winner",         away:"QF Winner",             group:"QF",  venue:"Boston",        tv:"BBC or ITV", notes:"Quarter-final." },
  { id:98, date:"2026-07-10",bst:"20:00",home:"QF Winner",         away:"QF Winner",             group:"QF",  venue:"Los Angeles",   tv:"BBC or ITV", notes:"Quarter-final." },
  { id:99, date:"2026-07-11",bst:"22:00",home:"QF Winner",         away:"QF Winner",             group:"QF",  venue:"Miami",         tv:"BBC or ITV", notes:"Quarter-final." },
  { id:100,date:"2026-07-12",bst:"02:00",home:"QF Winner",         away:"QF Winner",             group:"QF",  venue:"Kansas City",   tv:"BBC or ITV", notes:"Quarter-final." },
  { id:101,date:"2026-07-14",bst:"20:00",home:"SF Winner",         away:"SF Winner",             group:"SF",  venue:"Dallas",        tv:"BBC or ITV", notes:"Semi-final 1 — AT&T Stadium." },
  { id:102,date:"2026-07-15",bst:"20:00",home:"SF Winner",         away:"SF Winner",             group:"SF",  venue:"Atlanta",       tv:"BBC or ITV", notes:"Semi-final 2 — Mercedes-Benz Stadium." },
  { id:103,date:"2026-07-18",bst:"22:00",home:"SF Loser",          away:"SF Loser",              group:"3PO", venue:"Miami",         tv:"BBC or ITV", notes:"Third-place play-off." },
  { id:104,date:"2026-07-19",bst:"20:00",home:"Champion",          away:"Runner-up",             group:"FINAL",venue:"New York NJ",  tv:"BBC & ITV",  notes:"THE FINAL — MetLife Stadium, New Jersey. Shown simultaneously on BBC and ITV." },
];

function formatDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-GB", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
}

function getTodayUK() { return new Date().toISOString().split("T")[0]; }
function isPast(d)    { return d < getTodayUK(); }
function isToday(d)   { return d === getTodayUK(); }

function getGroupDates() {
  const map = {};
  ALL_FIXTURES.forEach(f => { if (!map[f.date]) map[f.date] = []; map[f.date].push(f); });
  return Object.keys(map).sort().map(d => ({ date: d, fixtures: map[d] }));
}

// ── Score status helpers ─────────────────────────────────────────────────────
function isLive(status)     { return ["IN_PLAY","PAUSED","HALF_TIME"].includes(status); }
function isFinished(status) { return ["FINISHED","AWARDED"].includes(status); }

function ScorePill({ fixture, liveData }) {
  const live = liveData && isLive(liveData.status);
  const finished = liveData && isFinished(liveData.status);
  const hasScore = liveData && liveData.homeScore !== null && liveData.homeScore !== undefined;

  if (live && hasScore) {
    return (
      <span style={{ background:"#7d0000", color:"#fff", fontWeight:900, padding:"2px 10px",
        borderRadius:4, fontSize:"0.95rem", fontFamily:"monospace", border:"2px solid #ff3333",
        animation:"pulse 1.5s infinite", display:"inline-flex", alignItems:"center", gap:5 }}>
        <span style={{ width:7, height:7, borderRadius:"50%", background:"#ff4444", display:"inline-block" }} />
        {liveData.homeScore}–{liveData.awayScore}
      </span>
    );
  }
  if (finished && hasScore) {
    return (
      <span style={{ background:"#0a1628", color:"#fff", fontWeight:900, padding:"2px 10px",
        borderRadius:4, fontSize:"0.95rem", fontFamily:"monospace", border:"1px solid #2a4a7a" }}>
        {liveData.homeScore}–{liveData.awayScore}
      </span>
    );
  }
  return <span style={{ color:"#334", fontWeight:700, fontSize:"0.75rem", padding:"0 4px" }}>v</span>;
}

// ── Channel badge ────────────────────────────────────────────────────────────
function ChannelBadge({ tv, size="normal" }) {
  const cfg = CHANNEL_COLORS[tv] || { bg:"#444", text:"#fff", label:tv };
  const url = CHANNEL_URLS[tv];
  return (
    <span onClick={e => { e.stopPropagation(); if (url) window.open(url,"_blank","noopener"); }}
      title={url ? `Watch on ${cfg.label}` : "Channel TBC"}
      style={{ background:cfg.bg, color:cfg.text,
        fontSize: size==="large" ? "0.85rem" : "0.68rem",
        fontWeight:700, padding: size==="large" ? "5px 14px" : "2px 8px",
        borderRadius:3, letterSpacing:"0.05em", whiteSpace:"nowrap",
        fontFamily:"'Arial Narrow',Arial,sans-serif", textTransform:"uppercase",
        cursor:url?"pointer":"default", border:"1px solid rgba(255,255,255,0.2)",
        transition:"opacity 0.15s,transform 0.1s", display:"inline-flex", alignItems:"center", gap:4,
        userSelect:"none" }}
      onMouseEnter={e=>{if(url){e.currentTarget.style.opacity="0.82";e.currentTarget.style.transform="scale(1.04)";}}}
      onMouseLeave={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.transform="scale(1)";}}>
      {size==="large" && url && <span style={{fontSize:"0.8em"}}>▶</span>}
      {cfg.label}
    </span>
  );
}

function GroupBadge({ group }) {
  const color = isKnockout(group) ? (ROUND_COLORS[group]||"#333") : FIFA_BLUE;
  return (
    <span style={{ background:color, color: group==="FINAL" ? FIFA_GOLD : "#fff",
      fontSize:"0.62rem", fontWeight:800, padding:"2px 7px", borderRadius:3,
      letterSpacing:"0.08em", fontFamily:"'Arial Narrow',Arial,sans-serif",
      textTransform:"uppercase", border: group==="FINAL" ? `1px solid ${FIFA_GOLD}` : "none" }}>
      {GROUP_LABELS[group]||group}
    </span>
  );
}

function MatchCard({ fixture, liveData, onClick }) {
  const past = isPast(fixture.date);
  const isFinal = fixture.group === "FINAL";
  const live = liveData && isLive(liveData.status);

  return (
    <div onClick={() => !past && onClick(fixture)}
      style={{ background: past ? "#111827" : isFinal ? "linear-gradient(135deg,#0a1628,#1a0a00)" : "#0f1e3a",
        border: live ? "1px solid #ff3333" : isFinal ? `2px solid ${FIFA_GOLD}` : past ? "1px solid #1a2a40" : "1px solid #1e3a6e",
        borderRadius:8, padding:"11px 14px", cursor: past?"default":"pointer",
        transition:"border-color 0.15s", opacity: past?0.7:1, position:"relative", overflow:"hidden" }}
      onMouseEnter={e=>{if(!past)e.currentTarget.style.borderColor=live?"#ff5555":FIFA_GOLD;}}
      onMouseLeave={e=>{if(!past)e.currentTarget.style.borderColor=live?"#ff3333":isFinal?FIFA_GOLD:"#1e3a6e";}}>

      {isFinal && <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${FIFA_GOLD},transparent)`}} />}
      {live && <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:"linear-gradient(90deg,transparent,#ff3333,transparent)"}} />}

      <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
        <div style={{minWidth:48,textAlign:"center",flexShrink:0}}>
          <div style={{color: live?"#ff6666": past?"#556":FIFA_GOLD, fontWeight:800, fontSize:"0.95rem", fontFamily:"monospace"}}>
            {live ? "LIVE" : fixture.bst}
          </div>
          {!live && <div style={{color:"#334",fontSize:"0.5rem",letterSpacing:"0.06em",textTransform:"uppercase"}}>BST</div>}
        </div>

        <div style={{flex:1,display:"flex",alignItems:"center",gap:6,minWidth:180}}>
          <span style={{fontSize:"1.2rem"}}>{getFlag(fixture.home)}</span>
          <span style={{color:past?"#8899bb":"#ddeeff",fontWeight:700,fontSize:"0.85rem",flex:1}}>{fixture.home}</span>
          <ScorePill fixture={fixture} liveData={liveData} />
          <span style={{color:past?"#8899bb":"#ddeeff",fontWeight:700,fontSize:"0.85rem",flex:1,textAlign:"right"}}>{fixture.away}</span>
          <span style={{fontSize:"1.2rem"}}>{getFlag(fixture.away)}</span>
        </div>

        <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3,flexShrink:0}}>
          <div onClick={e=>e.stopPropagation()}><ChannelBadge tv={fixture.tv} /></div>
          <span style={{color:"#445",fontSize:"0.58rem",textAlign:"right"}}>{fixture.venue}</span>
          <GroupBadge group={fixture.group} />
        </div>
        {!past && <span style={{color:"#334",fontSize:"0.6rem",flexShrink:0}}>ℹ</span>}
      </div>
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────────
function Modal({ fixture, liveData, onClose }) {
  if (!fixture) return null;
  const live = liveData && isLive(liveData.status);
  const finished = liveData && isFinished(liveData.status);
  const hasScore = liveData && liveData.homeScore !== null && liveData.homeScore !== undefined;

  const streamingMap = {
    "ITV1":       ["ITV1 — Freeview ch 3 / Sky 103 / Virgin 103","Stream free on ITVX (no subscription)"],
    "ITV4":       ["ITV4 — Freeview ch 24 / Sky 117 / Virgin 116","Stream free on ITVX (no subscription)"],
    "ITV":        ["ITV1 — Freeview ch 3","Stream free on ITVX (no subscription)"],
    "ITV1 / STV": ["ITV1 in England & Wales — Freeview ch 3","STV in Scotland — STV Player app","Stream on ITVX or STV Player (both free)"],
    "BBC One":    ["BBC One — Freeview ch 1 / Sky 101 / Virgin 101","Stream free on BBC iPlayer (TV Licence required)"],
    "BBC Two":    ["BBC Two — Freeview ch 2 / Sky 102 / Virgin 102","Stream free on BBC iPlayer (TV Licence required)"],
    "BBC":        ["BBC One or BBC Two — Freeview ch 1 or 2","Stream free on BBC iPlayer (TV Licence required)"],
    "BBC & ITV":  ["BBC One — Freeview ch 1","ITV1 — Freeview ch 3","Both channels show the Final simultaneously","Stream on BBC iPlayer or ITVX"],
    "BBC or ITV": ["Channel not yet confirmed — check BBC Sport or ITV Sport closer to kick-off","Stream on BBC iPlayer or ITVX (both free)"],
  };
  const streams = streamingMap[fixture.tv] || ["Check BBC Sport or ITV Sport for details"];

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div style={{background:"linear-gradient(160deg,#0a1628,#050e20)",border:`2px solid ${fixture.group==="FINAL"?FIFA_GOLD:live?"#ff3333":"#1e3a6e"}`,borderRadius:12,padding:26,maxWidth:500,width:"100%",boxShadow:"0 20px 60px rgba(0,0,0,0.8)"}} onClick={e=>e.stopPropagation()}>

        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <GroupBadge group={fixture.group} />
            {live && <span style={{background:"#7d0000",color:"#fff",fontSize:"0.65rem",fontWeight:800,padding:"2px 8px",borderRadius:3,letterSpacing:"0.1em",border:"1px solid #ff3333"}}>● LIVE</span>}
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#667",cursor:"pointer",fontSize:"1.3rem",lineHeight:1,padding:0}}>✕</button>
        </div>

        <div style={{textAlign:"center",marginBottom:18}}>
          <div style={{fontSize:"2rem",marginBottom:6}}>{getFlag(fixture.home)} v {getFlag(fixture.away)}</div>
          <div style={{color:"#ddeeff",fontWeight:800,fontSize:"1.15rem"}}>{fixture.home} <span style={{color:"#445"}}>v</span> {fixture.away}</div>

          {hasScore ? (
            <div style={{margin:"10px 0"}}>
              <div style={{color:live?"#ff6666":"#fff",fontWeight:900,fontSize:"2.5rem",fontFamily:"monospace",letterSpacing:"0.1em"}}>
                {liveData.homeScore} – {liveData.awayScore}
              </div>
              <div style={{color:"#667",fontSize:"0.75rem"}}>{live?"In progress":finished?"Full time":""}</div>
            </div>
          ) : (
            <div style={{color:FIFA_GOLD,fontWeight:700,fontSize:"1.4rem",fontFamily:"monospace",marginTop:5}}>{fixture.bst} BST</div>
          )}
          <div style={{color:"#667",fontSize:"0.78rem",marginTop:3}}>{formatDate(fixture.date)} · {fixture.venue}</div>
        </div>

        <div style={{background:"#0d1e3a",borderRadius:8,padding:"14px 16px",marginBottom:12,border:"1px solid #1e3a6e"}}>
          <div style={{color:"#8899bb",fontSize:"0.68rem",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:10}}>Watch in the UK — click to open</div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,flexWrap:"wrap"}}>
            <ChannelBadge tv={fixture.tv} size="large" />
            <span style={{color:"#8899bb",fontSize:"0.78rem"}}>Free to air · no subscription</span>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            {streams.map((s,i)=><div key={i} style={{color:"#6688aa",fontSize:"0.76rem",paddingLeft:2}}>› {s}</div>)}
          </div>
        </div>

        {fixture.notes && (
          <div style={{background:"#0a1825",borderRadius:8,padding:"10px 13px",border:"1px solid #162a44",color:"#6688aa",fontSize:"0.78rem",lineHeight:1.55}}>
            {fixture.notes}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Status bar ───────────────────────────────────────────────────────────────
function StatusBar({ lastUpdated, loading, error, liveCount }) {
  const t = lastUpdated ? new Date(lastUpdated).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit"}) : null;
  return (
    <div style={{display:"flex",gap:8,alignItems:"center",justifyContent:"center",flexWrap:"wrap",marginBottom:10,minHeight:22}}>
      {loading && <span style={{color:"#556",fontSize:"0.68rem"}}>↻ Refreshing…</span>}
      {error   && <span style={{color:"#884444",fontSize:"0.68rem"}}>⚠ Score update failed</span>}
      {liveCount > 0 && <span style={{color:"#ff6666",fontSize:"0.68rem",fontWeight:700}}>● {liveCount} match{liveCount>1?"es":""} live</span>}
      {t && !loading && <span style={{color:"#334",fontSize:"0.65rem"}}>Scores updated {t}</span>}
    </div>
  );
}

// ── Main app ─────────────────────────────────────────────────────────────────
export default function App() {
  const [collapsedDates, setCollapsedDates] = useState({});
  const [selected, setSelected]             = useState(null);
  const [filter, setFilter]                 = useState("ALL");
  const [scoreMap, setScoreMap]             = useState({});   // key: "home|away" → live data
  const [lastUpdated, setLastUpdated]       = useState(null);
  const [loading, setLoading]               = useState(false);
  const [apiError, setApiError]             = useState(false);

  const grouped = getGroupDates();

  // Auto-collapse past dates on mount
  useEffect(() => {
    const init = {};
    grouped.forEach(({ date }) => { if (isPast(date)) init[date] = true; });
    setCollapsedDates(init);
  }, []);

  // Fetch scores from our Netlify function
  const fetchScores = useCallback(async () => {
    setLoading(true);
    setApiError(false);
    try {
      const res = await fetch("/api/scores");
      if (!res.ok) throw new Error("Bad response");
      const data = await res.json();
      const map = {};
      (data.matches || []).forEach(m => {
        const home = norm(m.homeTeam);
        const away = norm(m.awayTeam);
        map[`${home}|${away}`] = m;
      });
      setScoreMap(map);
      setLastUpdated(Date.now());
    } catch {
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount, then every 60s
  useEffect(() => {
    fetchScores();
    const interval = setInterval(fetchScores, 60000);
    return () => clearInterval(interval);
  }, [fetchScores]);

  // Poll every 30s if any match is live
  const liveMatches = Object.values(scoreMap).filter(m => isLive(m.status));
  useEffect(() => {
    if (liveMatches.length === 0) return;
    const fast = setInterval(fetchScores, 30000);
    return () => clearInterval(fast);
  }, [liveMatches.length, fetchScores]);

  const getLiveData = (fixture) => scoreMap[`${fixture.home}|${fixture.away}`] || null;

  const toggleDate = (date) => setCollapsedDates(p => ({ ...p, [date]: !p[date] }));

  const filterFixtures = (fixtures) => {
    if (filter === "ALL") return fixtures;
    if (filter === "KNOCKOUT") return fixtures.filter(f => isKnockout(f.group));
    return fixtures.filter(f => f.home === filter || f.away === filter || isKnockout(f.group));
  };

  const total  = ALL_FIXTURES.length;
  const played = ALL_FIXTURES.filter(f => isPast(f.date)).length;

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,#020b1a 0%,#040f22 40%,#020b18 100%)",fontFamily:"'Trebuchet MS','Segoe UI',sans-serif",color:"#ccddf0"}}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}}`}</style>

      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${FIFA_BLUE} 0%,#001a54 60%,#0a2060 100%)`,padding:"22px 16px 18px",textAlign:"center",borderBottom:`3px solid ${FIFA_GOLD}`,boxShadow:"0 4px 30px rgba(0,48,135,0.6)"}}>
        <div style={{fontSize:"0.85rem",letterSpacing:"0.3em",color:FIFA_GOLD,marginBottom:4}}>★ ★ ★ ★ ★ ★ ★ ★</div>
        <div style={{color:FIFA_GOLD,fontSize:"0.7rem",letterSpacing:"0.25em",textTransform:"uppercase",fontWeight:700,marginBottom:3}}>FIFA</div>
        <h1 style={{color:"#fff",margin:"0 0 3px",fontSize:"clamp(1.3rem,5vw,2.1rem)",fontWeight:900,letterSpacing:"-0.02em",textShadow:"0 2px 10px rgba(0,0,0,0.4)"}}>World Cup 2026</h1>
        <div style={{color:FIFA_GOLD,fontWeight:700,fontSize:"0.8rem",letterSpacing:"0.1em",marginBottom:12}}>USA · CANADA · MEXICO · 11 JUN – 19 JUL</div>

        {/* Progress */}
        <div style={{maxWidth:320,margin:"0 auto 14px"}}>
          <div style={{color:"#667",fontSize:"0.67rem",marginBottom:3}}>{played} of {total} matches played</div>
          <div style={{background:"rgba(255,255,255,0.1)",borderRadius:4,height:4,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${(played/total)*100}%`,background:`linear-gradient(90deg,${FIFA_GOLD},#e8c85a)`,borderRadius:4}} />
          </div>
        </div>

        {/* Info chips */}
        <div style={{display:"flex",gap:6,justifyContent:"center",flexWrap:"wrap",marginBottom:14}}>
          {[{l:"BBC iPlayer",c:"#B5121B"},{l:"ITVX / ITV1 / ITV4",c:"#003C8F"},{l:"All free to air",c:"#1a5e1a"},{l:"Live scores",c:"#7d0000"}].map(({l,c})=>(
            <span key={l} style={{background:c,color:"#fff",fontSize:"0.66rem",fontWeight:700,padding:"3px 9px",borderRadius:4,letterSpacing:"0.04em"}}>{l}</span>
          ))}
        </div>

        {/* Filter flags */}
        <div style={{display:"flex",gap:5,justifyContent:"center",flexWrap:"wrap"}}>
          {FILTERS.map(f=>(
            <button key={f.id} onClick={()=>setFilter(f.id)} title={f.label}
              style={{background:filter===f.id?FIFA_GOLD:"rgba(255,255,255,0.08)",color:filter===f.id?"#000":"#ccddf0",
                border:"none",borderRadius:6,padding:"6px 10px",cursor:"pointer",fontSize:"1.3rem",lineHeight:1,
                transition:"all 0.15s",boxShadow:filter===f.id?`0 0 8px ${FIFA_GOLD}66`:"none",
                outline:filter===f.id?`2px solid ${FIFA_GOLD}`:"none"}}>
              {f.flag}
            </button>
          ))}
        </div>
        <div style={{color:filter==="ALL"?"transparent":FIFA_GOLD,fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginTop:7,minHeight:14}}>
          {filter==="ALL"?"·":filter==="KNOCKOUT"?"Knockout rounds":`${filter} + all knockout matches`}
        </div>
      </div>

      {/* Fixture list */}
      <div style={{maxWidth:760,margin:"0 auto",padding:"14px 10px 40px"}}>
        <StatusBar lastUpdated={lastUpdated} loading={loading} error={apiError} liveCount={liveMatches.length} />

        {grouped.map(({ date, fixtures }) => {
          const filtered = filterFixtures(fixtures);
          if (filtered.length === 0) return null;
          const past    = isPast(date);
          const today_  = isToday(date);
          const collapsed = collapsedDates[date];
          const dayHasLive = filtered.some(f => { const d = getLiveData(f); return d && isLive(d.status); });

          return (
            <div key={date} style={{marginBottom:7}}>
              <div onClick={()=>toggleDate(date)}
                style={{display:"flex",alignItems:"center",gap:10,padding:"9px 13px",cursor:"pointer",borderRadius:6,marginBottom:collapsed?0:5,
                  background:today_?"rgba(200,168,75,0.12)":dayHasLive?"rgba(120,0,0,0.2)":past?"rgba(255,255,255,0.025)":"rgba(0,48,135,0.22)",
                  border:today_?`1px solid ${FIFA_GOLD}40`:dayHasLive?"1px solid #ff333340":"1px solid transparent",transition:"background 0.15s"}}>
                <span style={{color:today_?FIFA_GOLD:dayHasLive?"#ff6666":past?"#334":"#8aabdd",fontWeight:800,fontSize:"0.82rem",letterSpacing:"0.03em",flex:1}}>
                  {dayHasLive?"🔴 ":today_?"🔴 TODAY — ":past?"✓ ":""}{formatDate(date)}
                </span>
                <span style={{color:"#445",fontSize:"0.67rem"}}>{filtered.length} match{filtered.length!==1?"es":""}</span>
                <span style={{color:"#334",fontSize:"0.75rem",transform:collapsed?"rotate(-90deg)":"none",transition:"transform 0.2s"}}>▾</span>
              </div>

              {!collapsed && (
                <div style={{display:"flex",flexDirection:"column",gap:5,paddingLeft:3}}>
                  {filtered.map(f=><MatchCard key={f.id} fixture={f} liveData={getLiveData(f)} onClick={setSelected} />)}
                </div>
              )}
            </div>
          );
        })}

        <div style={{textAlign:"center",marginTop:28,color:"#2a3a4a",fontSize:"0.7rem",lineHeight:1.7,borderTop:"1px solid #0d1e34",paddingTop:14}}>
          All times BST. Scores update automatically every 60 seconds, every 30 seconds when a match is live.<br/>
          Channel badges open BBC iPlayer or ITVX. Hover a flag filter for the country name.<br/>
          Score data via football-data.org.
        </div>
      </div>

      <Modal fixture={selected} liveData={selected ? getLiveData(selected) : null} onClose={()=>setSelected(null)} />
    </div>
  );
}
