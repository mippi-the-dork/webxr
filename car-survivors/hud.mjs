import {radiationNotice} from './radiation-zone.mjs';
import {weaponFeedback,shieldSlotFeedback} from './weapon-feedback.mjs';
import {attachTooltip} from './tooltips.mjs';
import {upgradeIdentity,recipeProgress,ingredientPresentation} from './item-presentation.mjs';
import {shieldLabel} from './shield-art.mjs';
import {inventorySignature} from './render-performance.mjs';
import {itemDescription,itemContext,upgradePreview,hudHelp,evolutionPreview,weaponUpgradePreview} from './item-help.mjs';
import {gaugeFraction,createOdometer} from './dashboard.mjs';
import {allWeapons,rankDescription,weaponStats} from './weapon-data.mjs';
import {milestoneGrowth} from './xp.mjs';
import {equipment} from './stats.mjs';
import {stageById} from './stages.mjs';
const icons={
	lock:"M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3 M12 14v3",
	"rail":"M3 8h15M3 16h15M6 12h16M18 8l4 4-4 4",
	"rear":"M4 7h9v10H4z M13 10h7 M13 14h7 M20 7l3 3-3 3",
	"boost-arc":"M5 18l7-7 7 7 M5 11l7-7 7 7",
	"harpoon":"M4 19l13-13 M13 4h7v7 M4 15v4h4 M9 20l-5-5",
	"oil":"M12 2c3 6 8 10 8 14a8 6 0 0 1-16 0c0-4 5-8 8-14z M7 17l4 2",
	"broadside":"M9 4h6v16H9z M9 8H2l4-4 M2 8l4 4 M15 16h7l-4-4 M22 16l-4 4",
	"seeker":"M3 20Q3 8 15 9 M12 4l9-2-2 9-7-7 M9 15l5 5",
	"repulsor":"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v4 M12 18v4 M2 12h4 M18 12h4 M4 4l3 3 M17 17l3 3",
	"distance":"M2 18h20 M4 13h8l8-5-8-5H4z M8 3v10 M12 5v6",
	"charge":"M4 6h16v14H4z M9 3h6v3 M13 8l-4 6h5l-2 4",
	"equipmentSlots":"M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M9 12a3 3 0 1 0 6 0 3 3 0 0 0 -6 0 M12 7.5v1.5 M12 15v1.5 M7.5 12h1.5 M15 12h1.5",
	"sentry":"M4 20h16 M8 20l4-6 4 6 M5 6h10v8H5z M15 8h7v4h-7",
	"revenge":"M4 5l8 7-8 7 M20 5l-8 7 8 7 M12 2v5 M12 17v5",
	"chain":"M3 6h5v5H3z M16 13h5v5h-5z M8 8l6 1-3 5 5 2",
	"mark":"M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M10 9l4 6 M14 9l-4 6",
	"vortex":"M12 12c4-5 9 1 5 6-5 6-16 1-15-7 1-7 10-11 17-6 M12 12l-3-2",
	"radial":"M12 2v7 M12 15v7 M2 12h7 M15 12h7 M5 5l4 4 M15 15l4 4 M5 19l4-4 M15 9l4-4",
	"idle-regulator":"M3 12h4l2-7 4 14 3-7h5",
	"starter-motor":"M4 13a8 8 0 1 0 16 0 8 8 0 0 0 -16 0 M12 9v4l3 2 M9.5 2h5 M12 2v3 M19 6l1.5-1.5",
	"odometer":"M3 5h18v14H3z M7 9h2v6H7z M13 9h4v6h-4z",
	"capacitor-bank":"M3 5h18v14H3z M8 8v8 M11 8v8 M15 8v8 M18 8v8",
	"sentry-battery":"M5 5h14v16H5z M9 2h6v3 M8 13h8 M12 9v8",
	"revenge-coil":"M3 6q5 0 5 6t5 6 5-6 3-6 M3 18q5 0 5-6t5-6 5 6 3 6",
	"arc-conductor":"M3 4h5v5H3z M16 15h5v5h-5z M8 6l7 4-5 4 6 3",
	"demolition-fuse":"M6 10h12v11H6z M12 10V5l4-3 M17 2l4 2 M19 7l3 2",
	"magnetic-core":"M12 8l4 4-4 4-4-4z M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0",
	"flare-rack":"M3 6h18v12H3z M7 8v8 M12 8v8 M17 8v8",
	"nitro-recycler":"M9 3h6v4l3 3v11H6V10l3-3z M13 10.5l-3 4h4l-2 4",
	transmission:'M4 4v16 M12 4v16 M20 4v8 M4 12h16',
	brakes:'M2 12a8 8 0 1 0 16 0 8 8 0 0 0 -16 0M7.5 12a2.5 2.5 0 1 0 5.0 0 2.5 2.5 0 0 0 -5.0 0 M10 6.5h.01 M10 17.5h.01 M4.5 12h.01 M15.5 12h.01 M19 7l3 2v6l-3 2',
	steering:'M5 12a7 7 0 1 0 14 0 7 7 0 0 0 -14 0M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0 M5 12h5.2 M13.8 12H19 M12 13.8V19 M3 8a10 10 0 0 1 7-5.5 M3 3v5h5',
	tires:'M5.5 10.5a6.5 6.5 0 1 0 13.0 0 6.5 6.5 0 0 0 -13.0 0M10 10.5a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M2 17.5h20 M5 17.5v3.5 M9 17.5v3.5 M13 17.5v3.5 M17 17.5v3.5',
	'nitro-tank':'M8 6h8v15H8z M10 3h4v3 M8 12h8',
	'nitro-valve':'M12 2c3 5 7 8 7 13a7 7 0 0 1-14 0c0-5 4-8 7-13z M13 10l-3 4h4l-2 4',
	'nitro-pump':'M13 7l-3 5h4l-3 5 M20 12a8 8 0 1 1-3-6.2 M20 4v4h-4',
	'boost-injector':'M13 2L5 13h7l-1 9 8-12h-7z',
	'ram-bumper':'M9 11h6l-1 9h-4z M9 11C6 12 3 10 3.5 7c.5-3 4-3.5 5-1s-1 3-2 2 M15 11c3 1 6-1 5.5-4-.5-3-4-3.5-5-1s1 3 2 2 M10.5 16h.01 M13.5 16h.01',
	'impact-cage':'M12 2v2l-5 1.5 10 2.5-10 2.5 10 2.5-10 2.5 10 2.5-10 2.5 5 1.5v1',
	gun:'M12.0 2.0L13.9 7.4L19.1 4.9L16.6 10.1L22.0 12.0L16.6 13.9L19.1 19.1L13.9 16.6L12.0 22.0L10.1 16.6L4.9 19.1L7.4 13.9L2.0 12.0L7.4 10.1L4.9 4.9L10.1 7.4z',
	rocket:'M4 17l12-12 5-1-1 5L8 21z M4 12v5 M12 20h5',
	pulse:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M7 7a7 7 0 1 0 10 10',
	scatter:'M3 12h7 M10 12l11-8 M10 12h11 M10 12l11 8',
	mine:'M4 16h16l-3-7H7z M12 9V4 M8 4h8',
	drone:'M4 4l16 16 M20 4L4 20 M8 8h8v8H8z',
	saw:'M12 2l3 4 5 1-1 5 3 4-5 2-2 4-4-3-5 1-1-5-3-3 4-4 1-5z',
	ricochet:'M3 18l6-12 6 12 6-12 M17 6h4v4',
	tesla:'M13 2L5 13h7l-1 9 8-12h-7z',
	cleaver:'M4 20L17 3l4 4-11 13z',
	mortar:'M3 20h18 M7 17L16 3l5 3-9 14',
	fuel:'M12 2c1 7 8 8 8 14a8 8 0 0 1-16 0c0-4 4-6 8-14z',
	cryo:'M12 2v20 M3 7l18 10 M3 17L21 7',
	shield:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z',
	damage:'M4 20L20 4 M13 4h7v7',
	armor:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M8.5 9.5L12 13l3.5-3.5 M8.5 13.5L12 17l3.5-3.5',
	health:'M12 21C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1.5A4.5 4.5 0 0 1 21 8c0 3-2 7-9 13z',
	regen:'M12 8v8 M8 12h8 M20 12a8 8 0 1 1-3-6.2 M20 4v4h-4',
	rate:'M12 3a9 9 0 1 0 9 9 M12 6v6l5 2',
	area:'M7 12a5 5 0 1 0 10 0 5 5 0 0 0 -10 0 M3 8V3h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5',
	velocity:'M2 8h15l-4-4 M17 8l-4 4 M4 16h16l-4-4 M20 16l-4 4',
	duration:'M6 2h12 M6 22h12 M7 2v4l5 6-5 6v4 M17 2v4l-5 6 5 6v4 M9.5 19.5h5',
	amount:'M3 4h8l2.5 2-2.5 2H3z M3 11h8l2.5 2-2.5 2H3z M3 18h8l2.5 2-2.5 2H3z M19 8v6 M16 11h6',
	speed:'M5.3 19.7A9.5 9.5 0 1 1 18.7 19.7 M4.4 13.0L6.0 13.0 M6.6 7.6L7.8 8.8 M12.0 5.4L12.0 7.0 M17.4 7.6L16.2 8.8 M12 13L16.6 8.9 M10.7 13a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0 -2.6 0',
	magnet:'M4 4v10a8 8 0 0 0 16 0V4h-5v10a3 3 0 0 1-6 0V4z',
	luck:'M5.5 9a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0M11.5 9a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0M5.5 15a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0M11.5 15a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0 M12 18.5l3 3.5',
	growth:'M12 21v-9 M12 12c0-4-3-6-7-6 0 4 3 6 7 6 M12 15c0-3 2-5 6-5 0 3-2 5-6 5',
	greed:'M5 7a7 3 0 1 0 14 0 7 3 0 1 0-14 0 M5 7v4a7 3 0 0 0 14 0V7 M5 11v4a7 3 0 0 0 14 0v-4 M5 15v4a7 3 0 0 0 14 0v-4',
	threat:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7 9.5l3.5 2 M17 9.5l-3.5 2 M8.5 16.5c2-2 5-2 7 0 M9 13h.01 M15 13h.01',
	revival:'M3 10h3V8h4V5h4v3h4v3h3v5h-3v3H7v-3H3z M10 13h4',omni:'M12 2l10 10-10 10L2 12z M12 7v10 M7 12h10',
	guard:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M8 12l3 3 5-6',
	density:'M3.5 5a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M3.5 12a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M3.5 19a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M10.5 5a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M10.5 12a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M10.5 19a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M17.5 5a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M17.5 12a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M17.5 19a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0',
	repair:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
	"scrap":"M10.2 4.7L10.7 2.1L13.3 2.1L13.8 4.7L15.9 5.6L18.1 4.1L19.9 5.9L18.4 8.1L19.3 10.2L21.9 10.7L21.9 13.3L19.3 13.8L18.4 15.9L19.9 18.1L18.1 19.9L15.9 18.4L13.8 19.3L13.3 21.9L10.7 21.9L10.2 19.3L8.1 18.4L5.9 19.9L4.1 18.1L5.6 15.9L4.7 13.8L2.1 13.3L2.1 10.7L4.7 10.2L5.6 8.1L4.1 5.9L5.9 4.1L8.1 5.6z M9 12a3 3 0 1 0 6 0 3 3 0 0 0 -6 0",
	"first-lap":"M6 8a6 6 0 1 0 12 0 6 6 0 0 0 -12 0 M8.5 13.5L7 22l5-3 5 3-1.5-8.5 M9.5 8l2 2 3.5-4",
	"scrap-ram":"M12.0 7.2L12.9 9.8L15.4 8.6L14.2 11.1L16.8 12.0L14.2 12.9L15.4 15.4L12.9 14.2L12.0 16.8L11.1 14.2L8.6 15.4L9.8 12.9L7.2 12.0L9.8 11.1L8.6 8.6L11.1 9.8z M3 3l5 5 M4.5 8H8V4.5 M21 21l-5-5 M19.5 16H16v3.5 M20 4l-2.5 2.5 M4 20l2.5-2.5",
	"terminal-boost":"M8 3h8l1 15H7z M9.5 7h5 M9.5 10.5h5 M9.5 14h5 M10 18v3 M14 18v3 M3 21h18",
	"gridlock-clear":"M12 3l4.5 15h-9z M5 21h14 M8.7 11.5h6.6 M3 5l2.5 2 M21 5l-2.5 2",
	"training-win":"M3 5h18v14H3z M6.5 10.5a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M5.5 16c.5-2 2-3 3-3s2.5 1 3 3 M14 9.5h5 M14 13h5",
	"final-active":"M4 20L19 5 M11 5h8v8 M2.5 12.5l4.5-4.5 M11.5 21.5l4.5-4.5",
	"silent-running":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7 11h2V9.5h2V8h2v1.5h2V11h2v4.5h-2V17H9v-1.5H7z M5.6 5.6l12.8 12.8",
	"clean-heat":"M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M12 18.5a4 4 0 0 1-4-4c0-2.5 2.5-4 2.5-6.5 2.5 1.5 5.5 3.5 5.5 6.5a4 4 0 0 1-4 4z",
	"dead-end":"M12 1.5l7 7-7 7-7-7z M9 7h6 M12 7v5 M3 17h18v4H3z M7 17l-2 4 M11 17l-2 4 M15 17l-2 4 M19 17l-2 4 M6 21v2 M18 21v2",
	"scrap-city":"M6 22V6 M10 22V6 M6 22l4-5-4-5 4-5 M4 22h8 M2 5h20 M6 6l2-4 2 4 M2 5v3h3V5 M18 5v9 M15.5 14h5v6h-5z M15.5 17h5",
	"terminal":"M5 10a7 7 0 0 1 14 0 M12 10l3.5-3.5 M12 10h.01 M12 22l-6-7h3.5v-3h5v3H18z",
	"gridlock":"M7 6h10a6 6 0 0 1 0 12H7A6 6 0 0 1 7 6z M5 12a2 2 0 1 0 4 0 2 2 0 0 0 -4 0M15 12a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M9 3v3 M12 3v3 M15 3v3 M9 18v3 M12 18v3 M15 18v3",
	"stage-gridlock":"M3 3l5 5 M4.5 8H8V4.5 M21 3l-5 5 M19.5 8H16V4.5 M3 21l5-5 M4.5 16H8v3.5 M21 21l5-5 M19.5 16H16v3.5 M9.5 11h5v4.5h-5z M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11",
	"training":"M7 3h10a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5z M9 8h6a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 15 16H9a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 9 8z M11 16.5v4 M13 16.5v4",
	"final":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0M6.5 12a5.5 5.5 0 1 0 11.0 0 5.5 5.5 0 0 0 -11.0 0M10.5 12a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0 M8.5 8.5l7 7 M15.5 8.500l-7 7 M2 7.5h2v3H2z M2 13.5h2v3H2z",
	"normal":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M10 8l6 4-6 4z",
	"rush":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7.5 8.5l4 3.5-4 3.5z M12.5 8.5l4 3.5-4 3.5z",
	"high-speed":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M6.5 16a6.5 6.5 0 1 1 11 0 M12 14l3.5-4.5 M12 14h.01",
	"inverted":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7.5 7v10 M12 10.5v6.5 M16.5 14v3",
	"endless":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M12 12c-1.2-2-2.4-2.8-3.4-2.8a2.8 2.8 0 0 0 0 5.6c1 0 2.2-.8 3.4-2.8 1.2 2 2.4 2.8 3.4 2.8a2.8 2.8 0 0 0 0-5.6c-1 0-2.2.8-3.4 2.8z",
	"solo":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7 10h8l2 1.5-2 1.5H7z M9 13v3",
	"outlaw":"M2.5 17.5a4 4 0 1 0 8 0 4 4 0 0 0 -8 0M13.5 6.5a4 4 0 1 0 8 0 4 4 0 0 0 -8 0M9.4 13.4a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0 -2.4 0M12.200000000000001 10.6a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0 -2.4 0 M8.5 11L5.5 8 M15.5 13l3 3",
	"brain-freeze":"M7 12h10l-5 10z M6 12a6 6 0 0 1 12 0 M10.8 4.2a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0 -2.4 0",
	"roadkill":"M4 10c0-3 1-5.500 2.500-7.500L10 5h4l3.500-2.500C19 4.500 20 7 20 10c0 6-3 10-8 10s-8-4-8-10z M5 11c2-1.500 5-1.500 7 .5 2-2 5-2 7-.5-1 2.500-4 3-7 1.500-3 1.500-6 1-7-1.500z M8.500 12h.01 M15.500 12h.01 M10.500 16.500h3 M12 15v1.500",
	"last-call":"M4 15v-3c0-3 4-5 8-5s8 2 8 5v3 M4 15h4v4H4z M16 15h4v4h-4z M9 3.5a4.5 4.5 0 0 1 6 0",
	"flatline":"M3 5h18v12H3z M9 21h6 M12 17v4 M6 11h3l1-2 1 4 1-2 M12 11h6",
	"undertaker":"M9.5 2h5L18 8l-3 14H9L6 8z M12 8v9 M9.5 11h5",
	"backfire":"M15.0 4.0L16.6 8.1L20.7 6.3L18.9 10.4L23.0 12.0L18.9 13.6L20.7 17.7L16.6 15.9L15.0 20.0L13.4 15.9L9.3 17.7L11.1 13.6L7.0 12.0L11.1 10.4L9.3 6.3L13.4 8.1z M2 10h4v4H2z",
	"dumpster-fire":"M12 10a3 3 0 0 1-3-3c0-2 2-3 2-5 2 1 4 3 4 5a3 3 0 0 1-3 3z M4 13h16l-1.5 8h-13z M3 13h18 M9 16v3 M12 16v3 M15 16v3",
	"wrecker":"M13 4a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M15 6v8a5 5 0 0 1-10 0v-2 M3 14l2-2.2 2 2.2",
	"detention":"M12 8c-2-2-7-1-7 5 0 5 3 8 5 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-3 5-8 0-6-5-7-7-5z M12 8c0-2 1-4 3-4.5",
	"overkill":"M5 11c-2-1-3-3-2-5s4-3 6-2c1-2 5-2 6 0 2-1 5 0 6 2s0 4-2 5 M5 11c3 2 11 2 14 0 M9.5 13.2c.5 3-.5 5-2 7h9c-1.500-2-2.500-4-2-7 M3 21h18",
	"jackpot":"M4 4h14v17H4z M7 8h8v5H7z M11 8v5 M18 9h2.5v6 M19.3 7.8a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0 -2.4 0 M8 17h6",
	"fast-food":"M4 11a8 6 0 0 1 16 0z M3 14c2 1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0 M4 17h16v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M9 8h.01 M13 7h.01 M16 9h.01",
	"buzzkill":"M5 14a6.500 4.500 0 1 0 13 0 6.500 4.500 0 0 0-13 0 M9.500 9.700v8.600 M13.500 9.700v8.600 M18 12.500l5 1.500-5 1.500 M9 9.500C8 5 11 3 12.500 6.500 M13 9.500c.5-4 3.500-5 4-2 M5 12.500L3 9.500 M3.500 14H3",
	"short-circuit":"M7 9h10v5a5 5 0 0 1-10 0z M9.5 9V4 M14.5 9V4 M12 19v3 M3 5l2.5 1.5 M21 5l-2.5 1.5 M2 11h2.5 M19.5 11H22",
	"hot-water":"M8 21V10a4 4 0 0 1 8 0v11 M6 21h12 M10 6.5V4h4v2.5 M8 13H5.5v3H8 M16 13h2.5v3H16",
	"hell-rider":"M5 21V11a7 7 0 0 1 14 0v10l-3.5-2.5-3.5 2.5-3.5-2.5L5 21z M9.5 10v2 M14.5 10v2",
	"gridlock":"M7 6h10a6 6 0 0 1 0 12H7A6 6 0 0 1 7 6z M5 12a2 2 0 1 0 4 0 2 2 0 0 0 -4 0M15 12a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M9 3v3 M12 3v3 M15 3v3 M9 18v3 M12 18v3 M15 18v3",
	"payload":"M3 9a9 6 0 0 1 18 0z M3 9l6 7 M21 9l-6 7 M12 9v7 M9 16h6v5H9z",
	"delivery-doom":"M12 2.5l8.5 4.5v10L12 21.5 3.5 17V7z M3.5 7L12 11.5 20.5 7 M12 11.5v10 M7.8 4.7l8.5 4.6",
	"taxi":"M8 12V6.5a1.2 1.2 0 0 1 2.4 0V11 M10.4 11V4.5a1.2 1.2 0 0 1 2.4 0V11 M12.8 11V5.5a1.2 1.2 0 0 1 2.4 0V12 M15.2 12V8.5a1.2 1.2 0 0 1 2.4 0V15c0 4-2 6-6 6h-1c-2 0-3-1-4-2.5L4.5 15a1.3 1.3 0 0 1 2-1.6L8 15z",
	"steamroller":"M6 14a6 6 0 1 0 12 0 6 6 0 0 0 -12 0M10.5 14a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0 M2 20h20 M8 3c-1.500 1.500 1.500 2.500 0 4 M12 2c-1.500 1.500 1.500 2.500 0 4 M16 3c-1.500 1.500 1.500 2.500 0 4",
	"tractor":"M7 11v9H4v-9z M7 11l4-8c2 0 3 1.5 2.5 3.5L13 10h6a2 2 0 0 1 2 2.5l-1.5 6A2 2 0 0 1 17.5 20H7",
	"fuel-tanker":"M12 2c3 5 7 8 7 13a7 7 0 0 1-14 0c0-5 4-8 7-13z M12 18.5a2.5 2.5 0 0 1-2.5-2.5c0-2 2-2.5 2-4.5 2 1 3 2.5 3 4.5a2.5 2.5 0 0 1-2.5 2.5z",
	"forklift":"M8.500 2v9a3.500 3.500 0 0 0 7 0V2 M12 14.500V22 M10 22h4 M4.500 4.500q-1.500 3 0 6 M19.500 4.500q1.500 3 0 6",
	"golf-cart":"M10 3v14 M10 3l8 3.500-8 3.500 M3 19a9 2.500 0 1 0 18 0 9 2.500 0 1 0-18 0 M14.2 17a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0 -2.6 0",
	"snowplow":"M6 21V9a6 6 0 0 1 12 0v12z M9 10h6 M9 13.5h6 M9 17h6",
	"party-bus":"M5 13a7 7 0 1 0 14 0 7 7 0 0 0 -14 0 M5 13h14 M12 6v14 M8.500 7.500q-2 5.500 0 11 M15.500 7.500q2 5.500 0 11 M12 2v4",
	"street-sweeper":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M7.5 18.5l4.5-12 4.5 12 M3.5 12.5h17",
	"personnel-carrier":"M21 12c-3-4.5-6-5-10-5H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h5c4 0 7-.5 10-5z M11 7v10 M2 9h1.5 M1 12h2 M2 15h1.5",
	"news-van":"M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v3 M8.5 21h7 M2 8q-1 3 0 6 M22 8q1 3 0 6",
	"combine-harvester":"M3 4h18v4H3z M6 8v12 M10 8v9 M14 8v12 M18 8v8",
	"camper-van":"M3 6v14 M3 16h18v4 M21 16v-3a3 3 0 0 0-3-3H10v6 M4.9 12.5a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0",
	"three-wheeler":"M3 12a4 4 0 1 0 8 0 4 4 0 0 0 -8 0 M6 11h.01 M11 12q2.200-3 4.500 0t4.500 0",
	"monster-limousine":"M8.5 8h7l-1 10a2.500 2.500 0 0 1-5 0z M8.500 9.500H5c-2 0-3-1-3-3.500 M15.500 9.500H19c2 0 3-1 3-3.500 M10 15h.01 M14 15h.01",
	"mobile-crane":"M3.5 14a6.5 6.5 0 1 0 13.0 0 6.5 6.5 0 0 0 -13.0 0 M14.5 9.5l2.5-2.5 M17 7q1.5-1 3 .5 M20 3v2.5 M22 5h-2.5 M18 3l-1 1.5",
	"logging-truck":"M3.5 17a4 4 0 1 0 8 0 4 4 0 0 0 -8 0M12.5 17a4 4 0 1 0 8 0 4 4 0 0 0 -8 0M8 8.5a4 4 0 1 0 8 0 4 4 0 0 0 -8 0 M7.5 17h.01 M16.5 17h.01 M12 8.5h.01",
	"lunar-rover":"M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z M18 3v3 M16.5 4.5h3",
	"armored-locomotive":"M5.5 11a6.5 6.5 0 1 0 13.0 0 6.5 6.5 0 0 0 -13.0 0M10 11a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M10 4.5V2h4v2.5 M4 19h16 M6 19l2 3 M10 19l1 3 M14 19l-1 3 M18 19l-2 3",
	"dragster":"M7 9h10v13H7z M7 13l5 2.5 5-2.5 M7 18l5 2.5 5-2.5 M8.5 6c-1.5-1.5 1-3 0-5.5 M12 6c-1.5-1.5 1-3 0-5.5 M15.5 6c-1.5-1.5 1-3 0-5.5",
	"formula-car":"M2 8h11a3 3 0 1 0-3-3 M2 12h17a3 3 0 1 1-3 3 M2 16h8a2.500 2.500 0 1 1-2.500 2.500",
	"derby-car":"M4 9c0-3 5-5 10-4 4 1 7 3 7 7 0 5-5 8-9 8-5 0-8-3-8-11z M9 10h7 M12.500 10v6",
	"luxury-suv":"M3 11a6 6 0 1 0 12 0 6 6 0 0 0 -12 0 M9 8a3 3 0 1 0 3 3 M2 18h15a3 3 0 0 0 3-3v-3 M20 12l-1.500-3.500 M20 12l2-3",
	"mail-truck":"M3 6h18v13H3z M3 6l9 7.500L21 6",
	"radar-station":"M5 6c-1 7 4 12 11 12z M12 12L15 7.5 M15 7.5h.01 M16 3a5 5 0 0 1 5 5 M16 6a2 2 0 0 1 2 2 M11 18v3 M8 21h6",
	"cement-mixer":"M7 9a5 1.800 0 1 0 10 0 5 1.800 0 1 0-10 0 M7 9v10 M17 9v10 M7 19a5 1.800 0 0 0 10 0 M7 14a5 1.800 0 0 0 10 0 M9 6c-1-1 1-2 0-3 M12 6c-1-1 1-2 0-3 M15 6c-1-1 1-2 0-3",
	"experimental-prototype":"M4 6c5 2 11 2 16 0-2 4-2 8 0 12-5-2-11-2-16 0 2-4 2-8 0-12z",
	"remote-controlled-car":"M6 9h12l2 3v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7z M7 15a2 2 0 1 0 4 0 2 2 0 0 0 -4 0M13 15a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M16 9V3 M13.500 4.500a3.500 3.500 0 0 1 5 0 M10.500 19.500h3",
	"alien-hover-vehicle":"M12 21c-3 0-6-5-6-10a6 6 0 0 1 12 0c0 5-3 10-6 10z M8.500 10l3 2 M15.500 10l-3 2",
	"junkyard-war-rig":"M5 11a7 7 0 0 1 14 0c0 2.500-1 3.500-2 4.500V19H7v-3.500C6 14.500 5 13.500 5 11z M9.500 11v1.500 M14.500 11v1.500 M10 16v3 M12 16v3 M14 16v3",
	"firepower":"M12.0 2.0L13.9 7.4L19.1 4.9L16.6 10.1L22.0 12.0L16.6 13.9L19.1 19.1L13.9 16.6L12.0 22.0L10.1 16.6L4.9 19.1L7.4 13.9L2.0 12.0L7.4 10.1L4.9 4.9L10.1 7.4z",
	"hp":"M12 21C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1.5A4.5 4.5 0 0 1 21 8c0 3-2 7-9 13z",
	"recovery":"M12 8v8 M8 12h8 M20 12a8 8 0 1 1-3-6.2 M20 4v4h-4",
	"cooldown":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M12 12V3 M12 12l7.5 4.5",
	"reroll":"M4 4h16v16H4z M7.6 8.5a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 0 0 -1.8 0M14.6 8.5a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 0 0 -1.8 0M11.1 12a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 0 0 -1.8 0M7.6 15.5a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 0 0 -1.8 0M14.6 15.5a0.9 0.9 0 1 0 1.8 0 0.9 0.9 0 0 0 -1.8 0",
	"skip":"M5 5l10 7-10 7z M18 5v14",
	"banish":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M5.6 5.6l12.8 12.8",
	"acceleration":"M3 6h4 M3 12h9 M3 18h14 M16 7l5 5-5 5",
	"braking":"M2 12a8 8 0 1 0 16 0 8 8 0 0 0 -16 0M7.5 12a2.5 2.5 0 1 0 5.0 0 2.5 2.5 0 0 0 -5.0 0 M10 6.5h.01 M10 17.5h.01 M4.5 12h.01 M15.5 12h.01 M19 7l3 2v6l-3 2",
	"turning":"M5 12a7 7 0 1 0 14 0 7 7 0 0 0 -14 0M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0 M5 12h5.2 M13.8 12H19 M12 13.8V19 M3 8a10 10 0 0 1 7-5.5 M3 3v5h5",
	"weight":"M7 8h10l3 13H4z M9 8a3 3 0 0 1 6 0 M10 14h4",
	"reload":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M12 12V3 M12 12l7.5 4.5",
	"size":"M3 5v14 M21 5v14 M3 12h18 M7 8.5L3 12l4 3.5 M17 8.5l4 3.5-4 3.5",
	"velocity":"M12.5 8a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0 M13.5 10.5L3 21 M12.5 6C8 6.5 4.5 9 3 12 M18 11.5C17.5 16 15 19.5 12 21",
	"weaponSlots":"M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M7 9h8l2 1.5-2 1.5H7z M9 12v3",
	"nitro-tank":"M9 3h6v4l3 3v11H6V10l3-3z M13 10.5l-3 4h4l-2 4",
	"boost-injector":"M5 18l7-7 7 7 M5 11l7-7 7 7",
	"magnet":"M12 8l4 4-4 4-4-4z M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0",
	"grip":"M5.5 10.5a6.5 6.5 0 1 0 13.0 0 6.5 6.5 0 0 0 -13.0 0M10 10.5a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M2 17.5h20 M5 17.5v3.5 M9 17.5v3.5 M13 17.5v3.5 M17 17.5v3.5",
	"nitroCapacity":"M9 3h6v4l3 3v11H6V10l3-3z M13 10.5l-3 4h4l-2 4",
	"nitroEfficiency":"M12 2c3 5 7 8 7 13a7 7 0 0 1-14 0c0-5 4-8 7-13z M13 10l-3 4h4l-2 4",
	"nitroRecharge":"M13 7l-3 5h4l-3 5 M20 12a8 8 0 1 1-3-6.2 M20 4v4h-4",
	"boostPower":"M5 18l7-7 7 7 M5 11l7-7 7 7",
	"ramPower":"M9 11h6l-1 9h-4z M9 11C6 12 3 10 3.5 7c.5-3 4-3.5 5-1s-1 3-2 2 M15 11c3 1 6-1 5.5-4-.5-3-4-3.5-5-1s1 3 2 2 M10.5 16h.01 M13.5 16h.01",
	"impactResistance":"M12 2v2l-5 1.5 10 2.5-10 2.5-10 2.5-10 2.5 10 2.5-10 2.5 5 1.5v1",
	"shutdownDelay":"M4 13a8 8 0 1 0 16 0 8 8 0 0 0 -16 0 M12 9v4l3 2 M9.5 2h5 M12 2v3 M19 6l1.5-1.5",
	"crankDuration":"M3 13a3 3 0 1 0 6 0 3 3 0 0 0 -6 0 M9 13h12 M17 13v3.5 M20 13v2.5 M4 5l1.5 2 M8 4v2.5 M12 5l-1.5 2",
	"bulletstorm":"M4.5 12a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0 M8 3v3 M8 18v3 M1.5 12h3 M14 12h8 M14 9l7-4 M14 15l7 4",
	"inferno":"M3.5 14.5a3.8 3.8 0 0 0 7.5 0c0-2.5-1.5-4-2-6-1 1-1.5 2-2.5 2 .5-2-.5-4-1.5-6C4 7 3.5 10 3.5 14.5z M12 11l9-5 M12.5 14.5H21 M12 18l9 4",
	"life-circuit":"M12 20L4.5 12.5a4.5 4.5 0 0 1 7.5-4.5 4.5 4.5 0 0 1 7.5 4.5z M2 12h4l2-3 3 6 2-3h2 M19 12h3 M12 8V4h5.5 M18.1 4a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 0 0 -2.8 0",
	"fortress":"M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M12 7l-4 7h8z M12 7v4",
	"fortune":"M3.5 16a4.5 4.5 0 1 0 9.0 0 4.5 4.5 0 0 0 -9.0 0 M8 14v4 M6.5 15.5h3 M13 12l5-6 M14 15l8-3 M11 9V2",
	"reactor":"M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0 M12 6l5.2 3v6L12 18l-5.2-3V9z M16 3.5A10 10 0 0 1 20.5 8 M8 20.5A10 10 0 0 1 3.5 16",
	"thunder":"M3.4 18a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0M8.4 6a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0M18.4 10a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0M14.4 20a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0 M5.7 16.2L8.0 13.9L7.0 10.1L9.3 7.8 M11.8 6.7L13.5 8.7L16.5 7.3L18.2 9.3 M19.3 11.8L17.3 13.5L18.7 16.5L16.7 18.2 M6.9 18.3L9.1 19.8L11.9 18.2L14.1 19.7 M10.7 7.7L11.3 11.6L14.7 14.4L15.3 18.3",
	"bloodsteel":"M4 14l10-10 4 4-10 10z M2.5 20.5l4-4 M18 13c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z",
	"demolition":"M3 21l6-6 M10.2 4a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0M17.7 6a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0M18.7 13.5a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0 M10 14l1.7-8.2 M10.5 13.5l7.5-6.2 M10.5 14l8 .1",
	"furnace":"M10.4 5a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0 M12 6.6V15 M12 8L3 4 M12 10.5L2 9 M12 13L4 15 M12 8l9-4 M12 10.5l10-1.5 M12 13l8 2 M12 15v2 M9.5 16l-1.5 5 M14.5 16l1.5 5 M12 17.5v4.5",
	"buckshot-storm":"M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0M10.5 6.5a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M15.3 14.75a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0M5.7 14.75a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0 M4.5 8A9 9 0 0 1 18 5 M18 5l.2-3.5 M18 5l-3.5.3 M19.5 16A9 9 0 0 1 6 19 M6 19l-.2 3.5 M6 19l3.5-.3",
	"minefield":"M2.7 17a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0 -4.6 0M16.7 17a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0 -4.6 0M9.7 7a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0 -4.6 0 M5 14.7v-1.5 M19 14.7v-1.5 M12 4.7V3.2 M6.4 15.2l4.2-6.4 M17.6 15.2l-4.2-6.4 M7.3 17h9.4",
	"absolute-zero":"M9 3v12 M3.8 6l10.4 6 M3.8 12l10.4-6 M7 4.5l2 1.5 2-1.5 M7 13.5l2-1.5 2 1.5 M14 17l8 2.5 M12 21l10 1.5",
	"aegis":"M12 4l6 2.5v4.5c0 3.5-3 6-6 7-3-1-6-3.5-6-7V6.5z M12 9v5 M9.5 11.5h5 M3.5 7.5c-1.5 3-1.5 6 0 9 M20.5 7.5c1.5 3 1.5 6 0 9",
	"black-thunder":"M15 2l-5 8h4l-5 9 M14 10l6 2.5-2 3.5 M10 6L4 5 M9 19l-5 2 M19 4l2 1-1.5 2z M17 19l2 .5-1 1.5z",
	"dead-rail":"M9 3L4 21 M15 3l5 18 M7.7 9h8.6 M5.6 17h12.8 M9.5 15l2.5-3.5 2.5 3.5",
	"rear-reaper":"M14 7h7v10h-7z M11 8H3 M11 12H6 M11 16H3 M6 5.5L3 8l3 2.5",
	"nitro-wrath":"M5 7h8v13H5z M7 4h4v3 M5 12h8 M16 9l3 4-3 4 M20 7l3 6-3 6",
	"chain-gang":"M15 8h7v7h-7z M17 15v2 M20 15v2 M8.5 10.5h4.5v4.5H8.5z M2 10.5h4.5v4.5H2z M13 13h2 M6.5 13h2 M16.5 5l2-2 2 2",
	"black-ice":"M9 3h6l5 18H4z M12 6v2 M12 10.5v2 M12 15v5 M10.3 16l3.4 2 M10.3 18l3.4-2",
	"iron-curtain":"M9 6h6v12H9z M8 7H3 M8 12H3 M8 17H3 M16 7h5 M16 12h5 M16 17h5 M2 4v16 M22 4v16",
	"hellhound":"M3 21Q4 13 14 12 M11.5 9.8L14.5 12l-3 2.2 M3 21Q5 8 17 5 M13.5 5.2L17 5l-1 3.5 M3 21Q9 17 21 18 M18 15.5l3 2.5-3 2.5",
	"shock-front":"M10.5 12a1.5 1.5 0 1 0 3.0 0 1.5 1.5 0 0 0 -3.0 0 M7.5 8.5A5 5 0 0 1 16.5 8.5 M16.5 15.5A5 5 0 0 1 7.5 15.5 M4.5 5.5A9 9 0 0 1 19.5 5.5 M19.5 18.5A9 9 0 0 1 4.5 18.5",
	"asphalt-reaper":"M3.5 8a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0M13.5 8a3.5 3.5 0 1 0 7.0 0 3.5 3.5 0 0 0 -7.0 0 M7 6.5v3 M5.5 8h3 M17 6.5v3 M15.5 8h3 M2 16q2.5-3 5 0t5 0 5 0 5 0 M2 21q2.5-3 5 0t5 0 5 0 5 0",
	"overcharge":"M13 5l-4 7h5l-3 7 M7 8.5a5 5 0 0 0 0 7 M17 8.5a5 5 0 0 1 0 7 M4 5.5a9.5 9.5 0 0 0 0 13 M20 5.5a9.5 9.5 0 0 1 0 13",
	"gun-nest":"M10 3h4v6h-4z M12 3V1 M3 14h4v6H3z M17 14h4v6h-4z M5 14v-2.5 M19 14v-2.5 M10 9l-3.5 5 M14 9l3.5 5",
	"payback":"M19 12a7 7 0 1 1-3-5.7 M17 2.5l-1 3.8 3.8-.8 M13 8l-3 5h4l-3 5",
	"chain-storm":"M2 2h4v4H2z M18 5h4v4h-4z M15 17h5v5h-5z M6 6l4 3-2 2 4 3 3 3 M10 9l8-2",
	"mass-extinction":"M10 12a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M3.5 3.5l3 3 M6.5 3.5l-3 3 M17.5 3.5l3 3 M20.5 3.5l-3 3 M10.5 18.5l3 3 M13.5 18.5l-3 3 M10.3 10.3L7.5 7.5 M13.7 10.3l2.8-2.8 M12 14v3",
	"singularity":"M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0 -3.6 0 M12 10.2C12 6 16 4 20 6 M12 13.8C12 18 8 20 4 18 M13.8 12C18 12 20 16 18 20 M10.2 12C6 12 4 8 6 4",
	"sunburst":"M9 12a3 3 0 1 0 6 0 3 3 0 0 0 -6 0 M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5.5 5.5L7 7 M17 17l1.5 1.5 M5.5 18.5L7 17 M17 7l1.5-1.5",
	"road-hammer":"M7 3h10v5H7z M12 8v9 M4 3l-2 5h3l-2 5 M2 21h5l2-2 3 2 3-2 2 2h5",
	"crosswind":"M3 3l8 16 M21 3l-8 16 M11.2 15L11 19 7.7 16.8 M12.8 15L13 19l3.3-2.2 M10 2h4v4h-4z",
	"kill-switch":"M2 21h20 M3.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0M17.4 17a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0 -3.2 0 M6 15.8L16 6.5 M16 6.5l2-2 2 2-2 2z",
	"siege-engine":"M4 19l8-11 4 3-8 11z M3 21h10 M17.3 5a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 0 0 -4.4 0 M19.5 .8v2 M19.5 7.2v2 M15.3 5h2 M21.7 5h2 M16 16h5v5h-5z",
	"event-horizon":"M9.5 12a2.5 2.5 0 1 0 5.0 0 2.5 2.5 0 0 0 -5.0 0 M5 12a7 7 0 0 1 7-7 M19 12a7 7 0 0 1-7 7 M2.5 2.5l3 3 M5.5 2.5l-3 3 M18.5 4.5l3 3 M21.5 4.5l-3 3 M4.5 18.5l3 3 M7.5 18.5l-3 3 M6 6l3.5 3.5 M18 7.5l-4 2.3 M6.5 17l3-3",
	"redline":"M3 18a9 9 0 1 1 18 0 M12 15l4-6 M17.5 8l1.5-1 M19.7 11l1.8-.3 M20.8 14.5l1.6.2 M8 21h8",
	"afterburn":"M3 19l3-4h8l-3 4z M12 21l3-4h7l-3 4z M9 12c-1.5-1.5-1-3.5 0-5 .5 1.5 2 2 2 3.5a2 2 0 0 1-2 1.5z M18 12c-1.5-1.5-1-3.5 0-5 .5 1.5 2 2 2 3.5a2 2 0 0 1-2 1.5z",
	"final-verdict":"M9 12a3 3 0 1 0 6 0 3 3 0 0 0 -6 0 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M12 4a8 8 0 0 1 6.9 4 M20 12.5a8 8 0 0 1-3.5 6.6 M7.5 19.1A8 8 0 0 1 4 12.5",
	"unstoppable":"M4 20L19 5 M11 5h8v8 M2.5 12.5l4.5-4.5 M11.5 21.5l4.5-4.5",
	"demolition-derby":"M12.0 7.2L12.9 9.8L15.4 8.6L14.2 11.1L16.8 12.0L14.2 12.9L15.4 15.4L12.9 14.2L12.0 16.8L11.1 14.2L8.6 15.4L9.8 12.9L7.2 12.0L9.8 11.1L8.6 8.6L11.1 9.8z M3 3l5 5 M4.5 8H8V4.5 M21 21l-5-5 M19.5 16H16v3.5 M20 4l-2.5 2.5 M4 20l2.5-2.5",
	"full-throttle":"M8 3h8l1 15H7z M9.5 7h5 M9.5 10.5h5 M9.5 14h5 M10 18v3 M14 18v3 M3 21h18",
	"heatproof":"M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M12 18.5a4 4 0 0 1-4-4c0-2.5 2.5-4 2.5-6.5 2.5 1.5 5.5 3.5 5.5 6.5a4 4 0 0 1-4 4z",
	"road-license":"M3 5h18v14H3z M6.5 10.5a2 2 0 1 0 4 0 2 2 0 0 0 -4 0 M5.5 16c.5-2 2-3 3-3s2.5 1 3 3 M14 9.5h5 M14 13h5",
	"road-tested":"M6 8a6 6 0 1 0 12 0 6 6 0 0 0 -12 0 M8.5 13.5L7 22l5-3 5 3-1.5-8.5 M9.5 8l2 2 3.5-4",
	"traffic-clearance":"M12 3l4.5 15h-9z M5 21h14 M8.7 11.5h6.6 M3 5l2.5 2 M21 5l-2.5 2",
	"home":"M3 11l9-8 9 8 M5 9.5V21h5v-6h4v6h5V9.5",
	"garage":"M3 21V9l9-6 9 6v12 M7 21v-9h10v9 M7 15h10 M7 18h10",
	"unlocks":"M6 11h12v10H6z M8 11V7a4 4 0 0 1 7.5-2 M12 15v2",
	"journal":"M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M5 19a2 2 0 0 1 2-2h12 M9 7h6 M9 10h4",
	"how-to":"M3 12a9 9 0 1 0 18 0 9 9 0 0 0 -18 0 M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7 M12 17h.01",
	"audio":"M4 9v6h4l5 4V5L8 9z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11",
	"recipes":"M3 3h6v6H3z M15 3h6v6h-6z M6 9v3l6 3 6-3V9 M12 15v2 M8 17h8v5H8z",
	"weapons":"M2 6h19v5H2z M5 11l-1 8h5l1-8 M10 11v3a2 2 0 0 0 4 0v-3",
	"equipment":"M14.5 3a5 5 0 0 0-4.5 7L3.5 16.5a2 2 0 0 0 3 3L13 13a5 5 0 0 0 7-4.5l-3 3-3-1-1-3z",
	"vehicles":"M4 14l2-6a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 6v4H4z M4 14h16 M7 17h.01 M17 17h.01 M3 11h1.5 M19.5 11H21",
	"stages":"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",
	"history":"M3 12a9 9 0 1 0 3-6.7 M3 4v5h5 M12 7v5l3 2",
	"audio-menu":"M4 9v6h4l5 4V5L8 9z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11"
};
export function iconPath(id){return icons[id]||icons[id.replace(/\d+$/,'')]||icons[allWeapons.find(w=>w.id===id)?.behavior||id]||'M4 4h16v16H4z'}
export function icon(id){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',iconPath(id));p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.7');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');svg.append(p);return svg}
export function clock(t){t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
export function fraction(n,d){return d>0?Math.max(0,Math.min(1,n/d)):0}
export function inventory(s){return {weapons:Array.from({length:s.rules.slots},(_,i)=>s.weapons[i]||null),passives:Array.from({length:s.rules.equipmentSlots||4},(_,i)=>equipment.filter(e=>s.ranks[e.id]>0).map(e=>({id:e.id,rank:s.ranks[e.id]}))[i]||null)}}
function slot(item,s){const el=document.createElement('div');el.className='equipment-slot';if(!item){el.classList.add('empty');el.textContent='+';el.setAttribute('aria-label','Empty slot');return el}const d=allWeapons.find(w=>w.id===item.id)||equipment.find(e=>e.id===item.id);el.classList.toggle('evolved',!!d?.advanced);el.classList.toggle('overclock',!!d&&item.rank>d.max);el.append(icon(item.id));const rank=document.createElement('span');rank.textContent=d?.advanced?'★'+(item.rank>d.max?'+'+(item.rank-d.max):item.rank):item.rank>d?.max?'+'+(item.rank-d.max):item.rank;el.append(rank);el.tabIndex=0;el.setAttribute('aria-label',(d?.name||item.id)+' · Rank '+item.rank);attachTooltip(el,{title:(d?.name||item.id)+' · Rank '+item.rank,sections:[{text:itemDescription(item.id)},{label:'Build context',text:itemContext(item.id,s)}]},{touch:true});return el}
export function makeHUD(){const get=id=>document.getElementById(id),nodes=Object.fromEntries(['hud-time','hud-stage','hud-wave','hud-level','hud-hp','hud-xp','hud-hp-fill','hud-xp-fill','hud-kills','hud-scrap','hud-status','hud-weapons','hud-passives','hud-progress','hud-progress-fill','hud-nitro','hud-nitro-fill'].map(id=>[id,get(id)]));for(const [id,description] of Object.entries(hudHelp)){const el=get(id);if(!el)continue;if(el.tagName!=='BUTTON')el.tabIndex=0;attachTooltip(el,{title:description.split(':')[0],sections:[{text:description}]},{touch:el.tagName!=='BUTTON'})}let previous='',lastRun=null;const wrecks=createOdometer(nodes['hud-kills']),scrap=createOdometer(nodes['hud-scrap']);const gauge=(id,n,d)=>{const v=gaugeFraction(n,d),el=nodes['hud-'+id+'-fill'];el.style.strokeDasharray=v*100+' 100';document.getElementById('dial-'+id).classList.toggle('low',v<=.25)};const text=(id,v)=>{if(nodes[id].textContent!==String(v))nodes[id].textContent=v};return {update(s){text('hud-time',clock(s.time));text('hud-stage',stageById(s.rules.stage).name);text('hud-wave',!s.started?'READY · LEAVE START CIRCLE':'WAVE '+s.wave+(s.waveName?' · '+s.waveName:''));text('hud-level','LV '+s.level);text('hud-hp',Math.ceil(s.p.hp)+' / '+Math.round(s.stats.hp));text('hud-xp',Math.floor(s.xp)+' / '+s.nextXP);gauge('hp',s.p.hp,s.stats.hp);gauge('xp',s.xp,s.nextXP);nodes['hud-progress-fill'].style.width=fraction(s.rules.endless?s.time%s.rules.duration:s.time,s.rules.duration)*100+'%';const reset=lastRun!==s;wrecks.update(s.kills,reset);scrap.update(s.scrap,reset);lastRun=s;text('hud-nitro',Math.ceil(s.nitro)+' / '+Math.round(s.stats.nitroCapacity));gauge('nitro',s.nitro,s.stats.nitroCapacity);document.getElementById('dial-nitro').classList.toggle('jammed',s.jamTimer>0);document.getElementById('dial-nitro').classList.toggle('boosting',s.boosting);document.getElementById('nitro-button').classList.toggle('boosting',s.boosting);document.getElementById('nitro-button').classList.toggle('jammed',s.jamTimer>0);text('hud-status',[s.engine==='off'?'ENGINE OFF · WEAPONS OFFLINE':s.engine==='cranking'?'ENGINE CRANKING '+Math.max(0,s.crank||0).toFixed(1)+'s':s.started&&s.slowTime>1?'ENGINE SHUTDOWN IN '+Math.max(0,s.stats.shutdownDelay-s.slowTime).toFixed(1)+'s':'',radiationNotice(s),s.hazardNotice||'',s.jamTimer>0?'NITRO DISABLED':'',milestoneGrowth(s.level)?'Milestone +50% XP':'',shieldLabel(s),s.feverTimer>0?'Scrap Rush '+Math.ceil(s.feverTimer)+'s':'',s.pickupNoticeTimer>0?s.pickupNotice:''].filter(Boolean).join(' · '));const key=inventorySignature(s);if(reset||key!==previous){previous=key;const inv=inventory(s);nodes['hud-weapons'].replaceChildren(...inv.weapons.map(item=>slot(item,s)));nodes['hud-passives'].replaceChildren(...inv.passives.map(item=>slot(item,s)))}for(let i=0;i<s.weapons.length;i++){const el=nodes['hud-weapons'].children[i];if(!el)continue;const w=s.weapons[i],shield=w.id==='shield'||w.id==='aegis';let f=weaponFeedback(w,s.time);if(shield){const v=weaponStats(w.id,w.rank,s.stats);f=shieldSlotFeedback(s,v.count,v.interval);el.dataset.shieldState=f.kind;el.classList.toggle('shield-empty',f.count===0);let pip=el.querySelector('.shield-pips');if(!pip){pip=document.createElement('div');pip.className='shield-pips';el.append(pip)}const key=f.count+'/'+f.max;if(pip.dataset.key!==key){pip.dataset.key=key;pip.replaceChildren(...Array.from({length:f.max},(_,j)=>{const p=document.createElement('i');p.className=j<f.count?'filled':'';return p}))}el.setAttribute('aria-label',(allWeapons.find(d=>d.id===w.id)?.name||w.id)+' · Rank '+w.rank+' · Shield '+key)}el.style.setProperty('--recovery',String(f.recovery));el.style.setProperty('--activation',String(f.flash));el.classList.toggle('offline',s.engine!=='running')}}}}
function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function itemRows(u,s){
 const rows=u.weapon?weaponUpgradePreview(u.id,s).map(r=>({label:(r.component?r.component+' · ':'')+r.label,value:(r.before===null?'':r.before+' → ')+r.after})):[];
 for(const entry of upgradePreview(u.id,s)){const split=entry.indexOf(': ');rows.push({label:entry.slice(0,split),value:entry.slice(split+2)})}
 return rows
}
function comparison(rows){const list=element('span','weapon-comparison');for(const r of rows){const row=element('span','weapon-comparison-row');row.append(element('span','comparison-label',r.label),element('span','comparison-value',r.value));list.append(row)}return list}
function recipeTiles(paths){
 const list=element('div','tooltip-recipes');
 for(const path of paths){
  const block=element('div','tooltip-recipe'+(path.ready?' ready':''));
  const heading=element('div','recipe-heading'),art=element('span','ingredient-icon result-icon');art.append(icon(path.id));
  const title=element('div','recipe-title');title.append(element('b','',path.name),element('small','',recipeProgress(path)));heading.append(art,title);block.append(heading);
  const ingredients=element('div','recipe-ingredients');
  for(const k of path.ingredients){
   const p=ingredientPresentation(k),row=element('div','recipe-ingredient '+p.state+(p.owned?' is-owned':' is-missing'));
   const art=element('span','ingredient-icon');art.append(icon(k.id),element('span','ingredient-marker',p.marker));
   const detail=element('div','ingredient-detail');detail.append(element('span','ingredient-name',k.name),element('small','ingredient-status',p.status));
   const ranks=element('span','ingredient-rank',p.rank);ranks.setAttribute('aria-label','Rank '+p.rank);
   row.append(art,detail,ranks);ingredients.append(row)
  }
  block.append(ingredients);list.append(block)
 }
 return list
}
function upgradeDetails(u,rank,s){
 const rows=itemRows(u,s),paths=evolutionPreview(u.id,s,{all:true});
 return {title:u.name,sections:[
  {label:'Mechanics',text:itemDescription(u.id)},
  {label:'Rank effect',text:u.weapon&&rank>1?rankDescription(u.id,rank):''},
  {label:'Stats',render:rows.length?()=>comparison(rows):null},
  {label:'Build context',text:itemContext(u.id,s,{includeRecipes:false})},
  {label:'Evolution recipes',render:paths.length?()=>recipeTiles(paths):null}
 ]}
}
export function upgradeCard(u,rank,s){
 const b=element('button','upgrade-card '+(u.weapon?'weapon':'passive')+' state-'+upgradeIdentity(u,rank).kind);b.type='button';
 const identity=upgradeIdentity(u,rank),head=element('span','upgrade-card-head'),art=element('span','upgrade-icon');art.append(icon(u.id));
 if(identity.rank){const badge=element('span','upgrade-rank-badge',String(rank));badge.setAttribute('aria-label','Resulting rank '+rank);art.append(badge)}
 const heading=element('span','upgrade-heading'),tag=element('small','upgrade-classification',(u.id==='repair'?'':u.weapon?'WEAPON · ':'EQUIPMENT · ')+identity.label.toUpperCase());
 heading.append(tag,element('strong','upgrade-name',u.name));head.append(art,heading);
 const copy=element('span','upgrade-copy'),desc=element('span','upgrade-description',u.desc||itemDescription(u.id));copy.append(desc);
 const rows=itemRows(u,s),visible=rows.slice(0,4);if(visible.length)copy.append(comparison(visible));
 if(rows.length>visible.length)copy.append(element('small','upgrade-extra-stats','+'+(rows.length-visible.length)+' more stats in details'));
 const paths=evolutionPreview(u.id,s);
 if(paths.length){
  const path=paths[0],summary=element('span','upgrade-recipe-summary'+(path.ready?' ready':'')),result=element('span','ingredient-icon');result.append(icon(path.id));
  const text=element('span','recipe-summary-copy');text.append(element('strong','',path.name),element('small','',recipeProgress(path)+(paths.length>1?' · +'+(paths.length-1)+' more':'')));summary.append(result,text);copy.append(summary)
 }
 b.append(head,copy);attachTooltip(b,upgradeDetails(u,rank,s));return b
}
export function upgradeInfoButton(u,rank,s){
 const b=element('button','upgrade-info','ⓘ');b.type='button';b.setAttribute('aria-label','Details for '+u.name);attachTooltip(b,upgradeDetails(u,rank,s),{explicit:true});return b
}
