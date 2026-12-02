document.addEventListener("DOMContentLoaded", () => {
// GAME DATA
const districts = {
1: { name: "Luxury", skill: "Career tribute", specialty: "Luxury goods" },
2: { name: "Masonry", skill: "Combat and strength", specialty: "Masonry" },
3: { name: "Technology", skill: "Engineering", specialty: "Technology" },
4: { name: "Fishing", skill: "Swimming", specialty: "Fishing" },
5: { name: "Power", skill: "Strategy", specialty: "Electricity" },
6: { name: "Transportation", skill: "Speed", specialty: "Transportation" },
7: { name: "Lumber", skill: "Survival", specialty: "Lumber" },
8: { name: "Textiles", skill: "Agility", specialty: "Textiles" },
9: { name: "Grain", skill: "Endurance", specialty: "Grain" },
10: { name: "Livestock", skill: "Tracking", specialty: "Livestock" },
11: { name: "Agriculture", skill: "Plant knowledge", specialty: "Agriculture" },
12: { name: "Mining", skill: "Resourcefulness", specialty: "Mining" }
};

const eras = {
lucy: {
title: "The 10th Hunger Games",
arena: "Capitol Zoo",
count: 24,
locations: ["The Meadow", "The Ruins", "The Enclosure", "The Cornucopia"]
},
haymitch: {
title: "The 50th Hunger Games",
arena: "The Mountain Arena",
count: 48,
locations: ["The Lake", "The Forest", "The Mountain", "The Cornucopia"]
},
katniss: {
title: "The 74th Hunger Games",
arena: "The Forest Arena",
count: 24,
locations: ["The Forest", "The Stream", "The Cornucopia", "The Cave"]
}
};

const firstNames = [
"Cato", "Clove", "Rue", "Thresh", "Marvel", "Glimmer",
"Finnick", "Annie", "Johanna", "Beetee", "Wiress",
"Mags", "Foxface", "Cashmere", "Gloss", "Brutus",
"Enobaria", "Seeder", "Chaff", "Mizzen", "Coral",
"Wovey", "Treech", "Lammina", "Reaper", "Lamina",
"Dill", "Jessup", "Marcus", "Myrtle", "Silka"
];

const lastNames = [
"Everdeen", "Mellark", "Odair", "Abernathy", "Baird",
"Snow", "Flickerman", "Hawthorne", "Cardew", "Crane",
"Dovewood", "Vale", "Ashford", "Bell", "Rivers",
"Mason", "Thorne", "Blackwood", "Crest", "Wells"
];

const personalities = [
"Quiet but observant",
"Charming and manipulative",
"Funny and unpredictable",
"Ambitious and competitive",
"Kind but easily frightened",
"Independent and stubborn",
"Intelligent and calculating",
"Friendly but secretive",
"Confident and intimidating",
"Clever and resourceful"
];

const random = array => array[Math.floor(Math.random() * array.length)];
const randomNumber = (min, max) =>
Math.floor(Math.random() * (max - min + 1)) + min;

// GAME STATE
let selectedEra = "katniss";
let player = {};
let tributes = [];
let day = 1;
let supplies = 3;
let favor = 0;
let condition = 100;
let activeEvent = null;
let gameFinished = false;
let inventory = ["Water bottle", "Small backpack"];
let relationships = [];
let feed = [];

// ELEMENT HELPERS
const get = id => document.getElementById(id);

function showScreen(id) {
document.querySelectorAll(".screen").forEach(screen => {
screen.style.display = "none";
});

const screen = get(id);
if (screen) screen.style.display = "block";
}

function setText(id, value) {
const element = get(id);
if (element) element.textContent = value;
}

function addFeed(message) {
feed.unshift(message);
feed = feed.slice(0, 12);

const element = get("eventFeed");
if (element) {
element.innerHTML = "";
feed.forEach(item => {
const p = document.createElement("p");
p.textContent = item;
element.appendChild(p);
});
}
}

// DISTRICT DIRECTORY
function buildDistrictDirectory() {
const grid = get("districtGrid");
if (!grid) return;

grid.innerHTML = "";

Object.entries(districts).forEach(([number, district]) => {
const card = document.createElement("div");
card.className = "district-card";
card.innerHTML = `
<h3>District ${number}</h3>
<p>${district.name}</p>
<small>${district.specialty}</small>
`;
grid.appendChild(card);
});
}

// CHARACTER CREATOR
function updateCharacterPreview() {
const name = get("name")?.value || "Your Tribute";
const district = get("district")?.value || "12";

setText("previewName", name);
setText("previewDistrict", `District ${district}`);
setText("previewSkill", districts[district]?.skill || "Unknown");
}

["name", "district", "pronouns"].forEach(id => {
get(id)?.addEventListener("input", updateCharacterPreview);
get(id)?.addEventListener("change", updateCharacterPreview);
});

// RANDOM TRIBUTES
function createTribute(number) {
const district = number;
return {
id: crypto.randomUUID(),
name: `${random(firstNames)} ${random(lastNames)}`,
district,
personality: random(personalities),
status: "Alive",
alliance: null,
reputation: randomNumber(1, 10),
player: false
};
}

function generateTributes() {
const total = eras[selectedEra].count;
tributes = [];

for (let i = 0; i < total; i++) {
tributes.push(createTribute((i % 12) + 1));
}

const playerDistrict = Number(player.district);
const replacementIndex = tributes.findIndex(
tribute => tribute.district === playerDistrict
);

if (replacementIndex !== -1) {
tributes[replacementIndex] = {
...player,
id: "player",
status: "Alive",
alliance: null,
reputation: 5,
player: true
};
}

relationships = [];
tributes.forEach(tribute => {
if (!tribute.player && Math.random() < 0.2) {
relationships.push({
name: tribute.name,
district: tribute.district,
relationship: random(["Friendly", "Suspicious", "Hostile"])
});
}
});
}

// ARENA EVENTS
const events = [
{
title: "A Strange Noise",
text: "You hear movement somewhere nearby. You cannot tell whether another tribute is approaching.",
choices: [
{ label: "Investigate", effect: "investigate" },
{ label: "Stay hidden", effect: "hide" },
{ label: "Move somewhere else", effect: "move" }
]
},
{
title: "A Tribute Approaches",
text: "Another tribute steps into view. They seem unsure whether to trust you.",
choices: [
{ label: "Introduce yourself", effect: "friendly" },
{ label: "Keep your distance", effect: "avoid" },
{ label: "Suggest an alliance", effect: "alliance" }
]
},
{
title: "Sponsor Gift",
text: "A parachute lands nearby. Someone in the Capitol has sent you a gift.",
choices: [
{ label: "Open the gift", effect: "gift" },
{ label: "Leave it there", effect: "leave" }
]
},
{
title: "The Weather Changes",
text: "The arena becomes difficult to navigate as the weather shifts.",
choices: [
{ label: "Find shelter", effect: "rest" },
{ label: "Keep moving", effect: "move" }
]
},
{
title: "The Cornucopia",
text: "You spot supplies in the distance. Other tributes may have the same idea.",
choices: [
{ label: "Approach carefully", effect: "supplies" },
{ label: "Avoid the area", effect: "avoid" }
]
},
{
title: "A Quiet Moment",
text: "For once, the arena is quiet. You have a moment to think.",
choices: [
{ label: "Rest", effect: "rest" },
{ label: "Explore", effect: "investigate" }
]
},
{
title: "An Unexpected Encounter",
text: "You come across someone who seems willing to talk.",
choices: [
{ label: "Talk to them", effect: "friendly" },
{ label: "Walk away", effect: "avoid" }
]
},
{
title: "A Risky Opportunity",
text: "You notice something useful nearby, but getting it may attract attention.",
choices: [
{ label: "Take the opportunity", effect: "investigate" },
{ label: "Play it safe", effect: "hide" }
]
}
];

function startEvent() {
if (gameFinished) return;

activeEvent = random(events);
setText("eventTitle", activeEvent.title);
setText("eventText", activeEvent.text);

const choices = get("eventChoices");
if (!choices) return;

choices.innerHTML = "";

activeEvent.choices.forEach(choice => {
const button = document.createElement("button");
button.className = "choice";
button.textContent = choice.label;
button.addEventListener("click", () => resolveChoice(choice.effect));
choices.appendChild(button);
});
}

// PLAYER CHOICES
function resolveChoice(effect) {
if (gameFinished) return;

const playerTribute = tributes.find(t => t.player);

switch (effect) {
case "investigate":
if (Math.random() < 0.6) {
supplies++;
inventory.push(random(["Berries", "Rope", "Bandages", "Food"]));
addFeed("You found something useful while exploring.");
} else {
condition -= 10;
addFeed("Exploring was tiring. Your condition decreased.");
}
break;

case "hide":
addFeed("You found a quiet place to stay out of sight.");
condition = Math.min(100, condition + 5);
break;

case "move":
addFeed("You moved to a different part of the arena.");
break;

case "friendly":
if (playerTribute) {
const other = tributes.find(t => t.status === "Alive" && !t.player);
if (other) {
relationships.push({
name: other.name,
district: other.district,
relationship: "Friendly"
});
addFeed(`${other.name} seems willing to talk to you.`);
}
}
break;

case "avoid":
addFeed("You decided not to take the risk.");
break;

case "alliance":
const possibleAlly = tributes.find(
t => t.status === "Alive" && !t.player && !t.alliance
);

if (possibleAlly) {
possibleAlly.alliance = "player";
relationships.push({
name: possibleAlly.name,
district: possibleAlly.district,
relationship: "Ally"
});
addFeed(`${possibleAlly.name} agreed to an alliance.`);
} else {
addFeed("Nobody was willing to form an alliance.");
}
break;

case "gift":
const gift = random(["Food", "Water", "Medicine", "A warm blanket"]);
inventory.push(gift);
supplies++;
favor += 1;
addFeed(`Your sponsor sent you: ${gift}.`);
break;

case "leave":
addFeed("You left the gift behind.");
break;

case "rest":
condition = Math.min(100, condition + 15);
addFeed("You rested and regained some condition.");
break;

case "supplies":
supplies += randomNumber(1, 3);
inventory.push("Extra supplies");
addFeed("You managed to collect extra supplies.");
break;
}

condition = Math.max(0, Math.min(100, condition));
updateStats();
advanceDay();
}

// OTHER TRIBUTES
function simulateTributes() {
const alive = tributes.filter(t => t.status === "Alive" && !t.player);

alive.forEach(tribute => {
if (Math.random() < 0.12) {
tribute.status = "Eliminated";
addFeed(`The Capitol announces that ${tribute.name} has been eliminated.`);
}

if (!tribute.alliance && Math.random() < 0.08) {
tribute.alliance = random(["Career group", "Forest group", "Survivors"]);
}
});
}

// DAY PROGRESSION
function advanceDay() {
day++;

if (day > 1) {
simulateTributes();
}

const alive = tributes.filter(t => t.status === "Alive");

if (alive.length <= 1) {
finishGame();
return;
}

if (condition <= 0) {
const playerTribute = tributes.find(t => t.player);
if (playerTribute) playerTribute.status = "Eliminated";
finishGame();
return;
}

if (Math.random() < 0.08) {
condition -= 10;
addFeed("The arena takes its toll. Your condition has decreased.");
}

if (Math.random() < 0.12) {
favor++;
addFeed("The Capitol audience has started paying attention to you.");
}

updateStats();
startEvent();
}

// INTERFACE UPDATES
function updateStats() {
setText("dayNumber", day);
setText("remaining", tributes.filter(t => t.status === "Alive").length);
setText("condition", `${condition}%`);
setText("supplies", supplies);
setText("favor", favor);

const playerTribute = tributes.find(t => t.player);
setText("playerStatus", playerTribute?.status || "Unknown");

const inventoryElement = get("inventory");
if (inventoryElement) {
inventoryElement.innerHTML = "";
inventory.forEach(item => {
const li = document.createElement("li");
li.textContent = item;
inventoryElement.appendChild(li);
});
}

updateRoster();
updateRelationships();
}

function updateRoster() {
const roster = get("roster");
if (!roster) return;

roster.innerHTML = "";

tributes.forEach(tribute => {
const row = document.createElement("div");
row.className = "roster-row";
row.innerHTML = `
<span>${tribute.name}</span>
<span>District ${tribute.district}</span>
<span>${tribute.status}</span>
`;

if (tribute.player) row.classList.add("player-row");
roster.appendChild(row);
});
}

function updateRelationships() {
const element = get("relationships");
if (!element) return;

element.innerHTML = "";

relationships.forEach(person => {
const p = document.createElement("p");
p.textContent = `${person.name} — ${person.relationship}`;
element.appendChild(p);
});
}

// GAME END
function finishGame() {
gameFinished = true;

const playerTribute = tributes.find(t => t.player);
const won = playerTribute?.status === "Alive" &&
tributes.filter(t => t.status === "Alive").length === 1;

setText("endingTitle", won ? "VICTOR!" : "YOUR GAMES HAVE ENDED");
setText(
"endingText",
won
? `Congratulations, ${player.name}. You won the Hunger Games.`
: `Your story in the arena has come to an end. The Capitol remembers your name.`
);

setText("endingStats", `Days survived: ${day} | Supplies collected: ${supplies} | Sponsor favor: ${favor}`);

showScreen("gameOver");
}

// START GAME
function startGame() {
const name = get("name")?.value.trim();
const district = get("district")?.value || "12";

if (!name) {
alert("Please enter your tribute's name.");
return;
}

player = {
name,
district: Number(district),
pronouns: get("pronouns")?.value || "they/them",
personality: "Your story is still being written."
};

day = 1;
supplies = 3;
favor = 0;
condition = 100;
inventory = ["Water bottle", "Small backpack"];
feed = [];
gameFinished = false;

generateTributes();

const era = eras[selectedEra];

setText("gameEra", era.title);
setText("arenaName", era.arena);
setText("playerName", player.name);
setText("playerDistrict", `District ${player.district}`);
setText("location", random(era.locations));

showScreen("arena");
updateStats();
addFeed(`Welcome to ${era.title}. The Games have begun.`);
startEvent();
}

// BUTTONS AND NAVIGATION
document.querySelectorAll(".era-card").forEach(card => {
card.addEventListener("click", () => {
selectedEra = card.dataset.era;

if (!eras[selectedEra]) {
alert("This Games era is not available.");
return;
}

showScreen("creator");
});
});

get("enterButton")?.addEventListener("click", () => {
showScreen("eras");
});

get("homeButton")?.addEventListener("click", () => {
showScreen("home");
});

get("registerButton")?.addEventListener("click", startGame);

get("continueButton")?.addEventListener("click", () => {
if (!gameFinished) {
advanceDay();
}
});

get("playAgain")?.addEventListener("click", () => {
showScreen("home");
});

get("backToEras")?.addEventListener("click", () => {
showScreen("eras");
});

// INITIALIZE
buildDistrictDirectory();
updateCharacterPreview();
showScreen("home");
});
