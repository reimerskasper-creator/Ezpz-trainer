// Choose messages from the current diary and tracker selections. Store only tip IDs and rotation positions on this device.
(()=>{
 let library;
 const lines = {
 "home.steps": [
  "You have {n} steps left today. A walk now and another later can add up.",
  "{n} steps to go. Take them at your own pace.",
  "Your step goal is {n} steps away. Want to see your progress?",
  "You can spread those remaining {n} steps across your day.",
  "{n} steps left today. Every walk counts.",
  "There are {n} steps left on your ring. A good day for a favourite route?",
  "You’re {n} steps from your goal. One walk at a time.",
  "{n} steps still to go. Your weekly view is ready.",
  "There’s a {n}-step gap. A walk without a destination still has a point.",
  "Your steps are adding up. You have {n} to go.",
  "At {n} to go, a change of scenery might double as progress."
 ],
 "home.met": [
  "Step goal met. Shoes officially off duty.",
  "Today’s step ring is closed. Your feet get the credit.",
  "The step goal is in the books. Take the win.",
  "Your shoes can stop showing off now.",
  "Step goal done. Even ghosts appreciate good footwork.",
  "The ring’s closed. Give your feet the rest of the afternoon off from math.",
  "Goal met by actual human feet. I remain deeply impressed.",
  "That’s a full step ring today. I’m doing a small figure eight in your honor.",
  "Steps done. Whoever invented walking would be delighted.",
  "The step goal can stop checking its watch.",
  "The total got there one step at a time. It really does work that way."
 ],
 "home.empty": [
  "Want to see how today’s steps are coming along?",
  "Checking in from the trail. Your Steps page is ready when you are.",
  "I float everywhere. You get actual credit for walking.",
  "The trail’s here if you feel like getting outside.",
  "Got a few minutes between things? A walk fits there nicely.",
  "How’s your day moving along? The Steps page has the numbers.",
  "Your next step has no idea how ambitious the others are. Take it anyway.",
  "I can offer a trail and absolutely no expertise on shoelaces.",
  "A walk to get the mail can be the whole walk."
 ],
 "home.bank": [
  "You walked past your goal. Want to see what Step Bank does with eligible extra steps?",
  "Extra steps today? Meet Step Bank. There’s room for tomorrow in those shoes.",
  "You covered your goal and then some. Step Bank can explain how eligible surplus carries forward.",
  "The extra lap might come in handy another day. Take a look at Step Bank.",
  "Your walk went over the goal. Want to see how to save eligible extra steps?",
  "There are extra steps on the record. Step Bank can show you how eligible surplus is saved."
 ],
 "home.train": [
  "Workout logged. That’s one more day you showed up.",
  "Your workout is in the books. I’ll handle the floating victory lap.",
  "One workout logged. Take a minute to enjoy having done it.",
  "You made time to train. Let that count.",
  "Today’s workout is logged. I’m filing it under things you actually did.",
  "You put a session on the board. That counts even when the rest of the day goes sideways.",
  "The workout is saved. Go ahead and tell the part of you that nearly skipped it.",
  "Add one to the days you kept your promise to yourself.",
  "The training log has today’s session. The work is yours to be proud of.",
  "A workout made it from intention to record. That’s the bit that counts.",
  "Session stamped. My imaginary clipboard has excellent penmanship."
 ],
 "home.trainOpen": [
  "Have a workout in mind? We can pull up your training.",
  "Want to see what you’ve logged lately?",
  "The training page is ready whenever you are.",
  "Head to Progress to see what’s been adding up.",
  "Want to check the training log before choosing what’s next?",
  "A look back at your workouts can help you pick the next one.",
  "The history has your receipts. Start there if you’re deciding what’s next.",
  "Want to see how many sessions made it onto the board?",
  "Training progress is a tap away whenever you want the bigger picture."
 ],
 "home.sleepMet": [
  "Last night’s sleep goal is checked off. Sleep has the details.",
  "The pillow department filed a good report. Sleep goal met.",
  "Last night was a win. Give yourself credit for making time for it.",
  "You reached your sleep goal. Sleep has the details if you’re curious.",
  "Last night went in the win column. The nightcap can show you the numbers.",
  "An on-target night is in the log. It’s worth noticing what made it possible.",
  "You made room for rest. That’s a real thing you did.",
  "Sleep goal reached. The pillow’s getting an excellent performance review."
 ],
 "home.sleepShort": [
  "A shorter night is in the log. Sleep has a few ways to wind down.",
  "Sleep’s got the details if you want to look back at last night.",
  "If last night felt short, the sleep log agrees. You can see it there.",
  "It was a short night in the log. Hope the day gives you a softer gear.",
  "Last night came in under your goal. Sleep can put it beside the rest of the week.",
  "Shorter sleep is one piece of the day. Take a look if you want the details.",
  "A shorter night is recorded. I’ll leave the nightcap ghost to the bedtime planning."
 ],
 "home.sleepEmpty": [
  "Want to see your sleep log?",
  "The pillow ghost is taking quiet visitors.",
  "The Sleep page can hold last night if you want to add it.",
  "Morning report is pending from the pillow department.",
  "If you’re wondering how your sleep’s been lately, Sleep is where to look.",
  "Visit Sleep when you want to check the numbers behind the night.",
  "The nightcap is standing by. It has never once stood, but you get the idea."
 ],
 "home.eatEmpty": [
  "Chef’s around if you want to log a meal.",
  "The kitchen is open. The ghost is probably wearing the hat indoors again.",
  "Want to put something in the diary while you remember what was on the plate?",
  "Eat is ready if you feel like adding breakfast, lunch, or whatever we’re calling it.",
  "The chef has an open table and a log to go with it.",
  "Head to Eat if you want to save a meal before the day gets away from you.",
  "There’s always a seat for leftovers in the food diary."
 ],
 "home.eatMet": [
  "Chef reports your protein goal is met. Hat tip.",
  "Protein goal in the books. The chef’s taking a little bow.",
  "The protein goal’s logged as met. Eat has the full picture.",
  "The chef reports good news from the protein column.",
  "Protein target reached. One less thing to check today.",
  "Your logged protein reached the goal. A little kitchen applause is in order."
 ],
 "home.eatGap": [
  "Chef has your food log ready if you want a closer look.",
  "Want to see how the meals you logged add up?",
  "Eat has the serving sizes and totals if you want to see them.",
  "Curious where your food log landed? The chef’s got the details.",
  "You’ve got entries in Eat. The totals are ready when you want them.",
  "I asked Chef to keep the numbers handy. The food diary is a tap away."
 ],
 "home.zoneOpen": [
  "How’s the person behind the rings doing?",
  "Quick vibe check? Still loading is a legitimate state of being.",
  "Could you use a moment to get your shoulders out of your ears?",
  "Before the next thing, how’s your energy holding up?",
  "Zone is open for whatever sort of day showed up.",
  "Want a minute for yourself? Zone has a few ways to take one.",
  "What would make the next hour a little easier?"
 ],
 "home.zoneDone": [
  "You made time for yourself today. That deserves a nod.",
  "Zone check-in saved. A little room in a busy day can go a long way.",
  "Your Zone check-in is saved. You did something kind for future you.",
  "There’s a moment of today in your Zone log now.",
  "You paused long enough to check in with yourself. I like that.",
  "Check-in done. Hope the next thing gets a slightly less hurried you."
 ],
 "eat.empty": [
  "Chef’s ready when you have something to log.",
  "Got a meal to save? I’ve got the tiny imaginary clipboard.",
  "The diary’s open. Breakfast is welcome at any hour.",
  "Your first entry can be as simple as the meal you just had.",
  "The food diary has room for whatever was on the plate.",
  "Log what you remember while it’s still fresh.",
  "Your first entry can be a snack. The chef is open-minded.",
  "What would you put on the tiny menu for today?",
  "A plate, a bowl, a handful over the sink. It can go in the diary.",
  "Wrong fork? Fine. Wrong breakfast hour? Also fine. The diary is open.",
  "A meal you want to remember is a good place to start.",
  "Start with something easy to find in the food picker."
 ],
 "eat.planned": [
  "You’ve got meals lined up. Future you sends their regards.",
  "Today’s menu is already in the plan if you want to pull it up.",
  "Past you did a little prep. The meal plan is ready to help.",
  "Past you left a grocery-shaped love letter. Open your plan when you want it.",
  "Today’s plan has a menu. Pick whichever meal you actually made.",
  "The chef has a copy of your plan. The hat was optional, apparently.",
  "You already chose meals for today. They’re waiting in the plan.",
  "See what you planned before making a second decision about dinner."
 ],
 "eat.recent": [
  "Had one of your usuals? Quick Log can find it.",
  "If lunch made a repeat appearance, Quick Log is your shortcut.",
  "I recognize a returning menu when I see one. Quick Log can pull up recent entries.",
  "The sequel to yesterday’s lunch is welcome in Quick Log.",
  "Regular order? Pull up a recent meal from Quick Log.",
  "An old favorite can go in with a couple of taps.",
  "If you’re back to something familiar, the recent log may save some typing.",
  "Yesterday’s leftovers are today’s shortcut."
 ],
 "eat.logged": [
  "Your diary’s started. The rest can go in as you go.",
  "There’s an entry in the books. Tiny clipboard approved.",
  "One entry is enough to get the diary underway.",
  "Your log has a starting point. Add another meal when it suits you.",
  "I’ve got the entry. You can carry on with lunch.",
  "You gave future you a little more detail than a guess.",
  "Your food log is taking shape one plate at a time."
 ],
 "eat.met": [
  "Protein goal reached. Chef’s hat off to you!",
  "You reached your protein goal. I’ll take the hat off for this.",
  "Protein goal in the books. Kitchen high five.",
  "Today’s logged protein reached your goal. My tiny apron salutes you.",
  "That protein goal is checked off. Nice work.",
  "The protein target’s covered in your log. Chef approves.",
  "You landed on your protein goal today. Give those meals some credit.",
  "My calculator has put on a tiny party hat. Protein goal met.",
  "Today’s diary has enough protein to meet your target.",
  "Protein target reached. Your next meal can just be your next meal.",
  "The protein column says you made it. That deserves a nod.",
  "You logged your way to your protein target. Kitchen confetti is imaginary for hygiene reasons."
 ],
 "eat.gap": [
  "{n} g of protein to your goal. Eat Insights has the breakdown.",
  "Your log puts you {n} g from your protein goal. Want the details?",
  "{n} g left on your protein target. That’s where your diary stands.",
  "The diary has {n} g to go on protein today.",
  "{n} g is the gap between your logged protein and today’s goal.",
  "Curious what’s in the total? The log shows you what made up today’s protein.",
  "Eat Insights can put the {n} g gap in context.",
  "Today’s protein tally leaves {n} g to your goal."
 ],
 "eat.match": [
  "I found a recipe worth a look.",
  "Chef’s got a recipe idea for the gap.",
  "Want a recipe idea? I did the portion math in Eat Insights.",
  "The recipe I found has serving details in Eat Insights.",
  "Recipe idea found. The serving numbers are right beside it.",
  "I’ve got a meal idea with its portions already worked out.",
  "If you’re choosing what to cook next, I found something that fits your log.",
  "Chef did some meal math. You still get to decide if it sounds good."
 ],
 "eat.cookbook": [
  "I brought the chef hat. You pick the first recipe.",
  "See a recipe you’d make again? Tap its chef hat to start your Cookbook.",
  "The first page is yours. Save a recipe with the chef hat.",
  "One dish you’d happily repeat is all a Cookbook needs to get started.",
  "Find something good? The little chef hat gives it a page in your Cookbook."
 ],
 "eat.cover": [
  "You can put your own photo on a Cookbook cover. Tap Edit to make it yours.",
  "Give a Cookbook category your own cover photo. The Edit button has the keys.",
  "Your Cookbook can wear your photos. Open Edit to choose a cover.",
  "Made a dish you’re proud of? It can be the face of a Cookbook category."
 ],
 "eat.photo": [
  "Got a photo of the real thing? That can be your meal picture.",
  "You can add your own photo here. The meal gets to look like yours.",
  "If you have a photo handy, you can add it right here.",
  "A picture of your own plate makes the meal easier to find later.",
  "Want your meal card to look familiar next time? Give it your own photo."
 ],
 "sleep.empty": [
  "How was last night? Add sleep if you’d like to keep track.",
  "Your sleep log is open whenever you have a night to add.",
  "The pillow has declined to comment. Care to log last night?",
  "There’s room to add last night when you’re ready.",
  "Whenever you’re ready, there’s a place for last night in the sleep log.",
  "Some nights go by in a blur. Log what you know if you want to look back later.",
  "If your tracker missed the night, you can add it yourself.",
  "The diary’s ready for whatever the night gave you.",
  "The nightcap crew can work with one night at a time.",
  "Want to see how the week is shaping up? Any missing nights can be added.",
  "You can put a night in the log without solving the whole bedtime puzzle."
 ],
 "sleep.short": [
  "You logged {n} minutes below your goal. A gentle wind-down is there if you want it.",
  "A shorter night is in the books. Want a softer landing tonight?",
  "You came up {n} minutes short. See how this night fits into the week.",
  "Today has room for a slower gear after a shorter night.",
  "A short night can stand on its own. You can look back at the week for context.",
  "Last night was shorter than you planned. Give yourself room to ease into today.",
  "You logged a shorter night. When evening comes, Bedtime Mode is there.",
  "A little under your sleep goal today. The weekly view may be more helpful than one night.",
  "Your sleep log shows a {n}-minute gap. There’s still a whole evening to work with.",
  "Some nights are shorter. You can pick a small part of bedtime to make easier.",
  "The log shows {n} minutes under your goal. A quiet evening is an option."
 ],
 "sleep.met": [
  "Sleep goal met. What made it easier to switch off?",
  "Last night hit your sleep goal. Keep whatever helped.",
  "You made time for sleep and reached your goal. The nightcap approves.",
  "Give that night a little credit. Your sleep goal is checked off.",
  "The pillow gets a quiet high five. Goal met.",
  "Goal met. Was there anything about last night you’d repeat?",
  "Sleep goal reached. Maybe there’s a routine in there worth keeping.",
  "Last night made it into the good-night column.",
  "You got the rest you aimed for. Let yourself appreciate it.",
  "You hit the sleep goal. What would you make room for again tonight?",
  "That night met your goal. One little piece of routine might deserve a repeat."
 ],
 "sleep.plan": [
  "That was a good night. Want to give it a sequel?",
  "Sleep goal met. Want to set a wake-up time and see when to wind down?",
  "The pillow and I are accepting a recurring appointment.",
  "If last night worked, set a wake-up time to give the next one a little structure.",
  "The sleep plan can help find a bedtime that fits your morning.",
  "Want to plan around when you actually need to get up?",
  "Pick a wake-up time. I’ll bring the bedtime arithmetic."
 ],
 "sleep.trained": [
  "Workout logged after a shorter night. There’s a wind-down waiting when you want it.",
  "You trained today on a shorter night. Give the evening a little breathing room.",
  "The session is logged. After a shorter night, a calm evening might be welcome.",
  "That was a training day after a short night. How about an easier evening?",
  "Workout done. If you want to wind down later, the shortcut is right here.",
  "You trained and logged the shorter night. Tonight can be a fresh entry."
 ],
 "progress.steps": [
  "{n} steps left today. There’s room for a little walk if you feel like one.",
  "Today’s step log leaves {n} to go.",
  "{n} to go on today’s step goal. Errands are welcome to audition.",
  "Your step log shows {n} still to go. Little trips add up.",
  "{n} steps to reach the goal. There’s no official route.",
  "Today’s step gap is {n}. See what your next walk brings.",
  "{n} to hit your step target. Let ordinary movement count."
 ],
 "progress.met": [
  "Step goal met today. Your feet did the work.",
  "The steps are in. Take the win, even if it was all errands.",
  "Today’s step goal is done. That effort belongs to you.",
  "That was enough walking to reach today’s goal.",
  "Your step target is accounted for. Go about your day with excellent footwork.",
  "Today’s recorded steps reached the goal. Every little trip contributed.",
  "A full step ring is on the board. The shoes have earned a quiet corner."
 ],
 "progress.bank": [
  "Past you left something in the bank. You can use up to {n} steps toward today’s goal.",
  "Step Bank can cover up to {n} steps today if you want to use it.",
  "You have up to {n} steps available to top up today. The choice is yours.",
  "Banked steps can help close up to {n} of today’s gap.",
  "Up to {n} steps from the bank can go toward today’s goal."
 ],
 "progress.bankIntro": [
  "Step Bank can carry eligible extra steps into a later day, up to its cap.",
  "Steps above your goal can go into Step Bank after the day closes when it’s enabled.",
  "The bank is there for a lower-step day. Eligible extra steps fill it after the day ends.",
  "Think of Step Bank as a saved surplus for later. The current balance and switch are here."
 ],
 "progress.training": [
  "You logged {n} of your {goal} weekly workouts. Each one counts.",
  "Your last seven days include {n} of {goal} workouts. See what fit your week.",
  "{n} workouts logged toward {goal} for the week. The receipts are in History.",
  "The weekly log has {n} sessions out of your goal of {goal}.",
  "You’re at {n} of {goal} workouts in the last seven days. Have a look at what you made time for.",
  "{n} out of {goal} this week. Every logged session has a place in History.",
  "Your goal is {goal} weekly workouts. You have {n} recorded in the last seven days."
 ],
 "progress.trainingMet": [
  "Your weekly workout goal is in the books. Spectral high five.",
  "{n} workouts in the last seven days. Your goal was {goal}. Take the win.",
  "You reached your weekly training goal. Give the work a little credit.",
  "Weekly goal met. The history has {n} reasons to be pleased.",
  "You hit your weekly workout target. Let that be enough for a victory lap.",
  "You showed up enough times to hit your weekly goal. Give each session its credit.",
  "{n} sessions in the last seven days gets you to your weekly goal."
 ],
 "progress.zone": [
  "You checked in today. The notes are there if you want to revisit how it felt.",
  "You gave yourself a moment today. That belongs in your progress too.",
  "A Zone check-in happened today. Taking stock is a kind of effort too.",
  "You got a little of today into the Zone log. It’s there when you want to look back.",
  "Check-in saved today. Those moments can help you see how a week really felt."
 ],
 "progress.sleep": [
  "Sleep is in the log. Look at the week to see how this night fits.",
  "Want the wider view? Your sleep trend puts individual nights side by side.",
  "Put the last few nights side by side. The sleep chart can do that.",
  "The sleep trend gives one night some company.",
  "Sleep has enough of a story to keep in its own history.",
  "See how your recorded nights line up across the week."
 ],
 "progress.overall": [
  "Give the last seven days a look. Small efforts get easier to see together.",
  "Some progress is quiet. History is good at keeping receipts.",
  "Pick a pillar to see what’s been adding up.",
  "A single day is one entry. The trend gives you more to work with.",
  "The overall trend gives all those separate logs a place to meet.",
  "Want a wider angle on the week? The pillars are below.",
  "Compare a week of entries and see which habits fit your life right now.",
  "There’s more to the week than the latest number. The history’s here.",
  "What got easier to keep doing? Pick a pillar and look back."
 ],
 "zone.stress": [
  "Let’s make the next minute smaller. Want a short reset?",
  "A lot on the mind? We can start with one quiet moment.",
  "One small pause is available if you want it.",
  "You can give yourself a little room right here.",
  "You can pause without figuring out what comes next.",
  "Start wherever you are. A brief reset is here if you want it.",
  "If the day feels crowded, a pause can take up very little room.",
  "Want one quiet thing to do before the next task?",
  "You can take a little space to settle before carrying on.",
  "The check-in is enough. There’s a short reset if you’d like another moment."
 ],
 "zone.checked": [
  "You made time to check in. Want a quiet minute to go with it?",
  "Your check-in is saved. Let that little moment count.",
  "You took a moment for yourself today. I’m glad you did.",
  "You checked in. The rest of the day can wait for a breath.",
  "You checked in with yourself. Take a second to notice that.",
  "There’s room for another moment of quiet, if it feels right.",
  "You already gave today a check-in. Take the rest at your own pace.",
  "Your note is there if you want to come back to it.",
  "Check-in in the books. Breathe however you need to now."
 ],
 "zone.workout": [
  "Workout logged. How are you doing now that the weights are down?",
  "Training’s in the books. How’s your battery?",
  "You checked off the workout. Want to check in with yourself?",
  "You finished a workout. What’s the rest of you feeling?",
  "After a session, the little things can be easier to notice. Want to check in?",
  "The workout’s saved. A quick check-in can go beside it.",
  "How did training leave you feeling today?",
  "The weights had a turn. Want a few seconds to hear from the person lifting them?"
 ],
 "zone.empty": [
  "Still loading is a perfectly good answer to how you feel.",
  "How are you doing underneath the to-do list?",
  "Take a quick moment to see what kind of day you’re having.",
  "Want to check in? A couple of taps can be plenty.",
  "What’s taking up space in your head today?",
  "If the day had a volume knob, where is it right now?",
  "An ordinary day is welcome in the check-in too.",
  "You can choose whatever feels close enough today.",
  "Worn out, wired, or wonderfully average? There’s room for all three.",
  "How’s the day going on the inside?",
  "Take a second to notice what you’re bringing into the next hour."
 ],
 "zone.quiet": [
  "There’s a place to take a breather whenever you want one.",
  "Want to listen to something quieter than your thoughts?",
  "Pick a little quiet you can actually fit into today.",
  "There’s a little space here to let the day settle.",
  "Looking for a quieter end to the day? Wind Down is ready.",
  "Drop your shoulders if they’ve moved upstairs again.",
  "Want to listen to something that doesn’t need an answer?",
  "A quiet minute works fine without a plan.",
  "You can take a break from deciding things for a while."
 ],
 "home.stepsNear": [
  "{n} steps left. That’s one very small expedition.",
  "{n} to go. One lap around the room might make a dent.",
  "You’re down to the last {n}. Your shoes sensed a dramatic finish.",
  "{n} steps left if you want a short final lap.",
  "There are {n} steps between here and your goal. No hiking gear necessary.",
  "{n} to go. The long way back to your chair has entered the chat."
 ],
 "home.bankUsed": [
  "Your walk and saved steps both helped fill the ring today.",
  "Past you and present you teamed up on the step goal.",
  "You walked and used the steps you’d saved. That was the bank doing its job.",
  "Today’s step total includes a little help from a previous walk.",
  "Step Bank chipped in. Your walked total is still there to check separately.",
  "Both kinds of steps show on the ring today. Your actual walk still has its own count."
 ],
 "home.oneSleep": [
  "One night logged gives you a place to start spotting a pattern.",
  "There’s a night in the log now. Sleep can show you the details.",
  "You’ve got a night's worth of information to work from.",
  "A first sleep entry is enough to get the history started.",
  "The sleep log is officially awake, which feels a little backwards.",
  "Last night is recorded. Look back whenever you’re curious."
 ],
 "home.firstMeal": [
  "First meal entered today. The chef approves of getting the diary started.",
  "You got a meal into the diary. That’s enough to make a start.",
  "One entry is on the board. Add another when the day calls for it.",
  "Your food log is off the ground. That’s my area of expertise.",
  "The first meal has a record. My paperwork is exceptionally light.",
  "A meal made it into the log. Have a look in Eat if you want the details."
 ],
 "home.draft": [
  "Your workout has {n} sets left. Pick up where you left it when you’re ready.",
  "There are {n} sets left on the session you started.",
  "You already made a start. Your training log shows {n} sets to go.",
  "An unfinished session is in progress, with {n} sets left.",
  "Your workout progress is recorded. {n} sets are still open.",
  "The sets you finished belong to you. Training has {n} left on that session."
 ],
 "eat.one": [
  "One meal entry in the books. I’ll keep the page open.",
  "Your diary has one entry for today. That’s a perfectly good beginning.",
  "Today’s log has its first entry. Chef can take it from there.",
  "Your first entry showed up. The clipboard finally has a purpose.",
  "First entry saved. The next one can wait until there’s something to add.",
  "There’s one entry today. A day of eating gets logged one plate at a time."
 ],
 "eat.several": [
  "You’ve logged {n} entries today. The diary has the details if you need them.",
  "{n} entries in the log. The chef’s handwriting remains suspiciously legible.",
  "Today’s {n} entries give the diary something to add up.",
  "You have {n} entries to look back on today.",
  "The diary is up to {n} entries. Want a look at how they add up?",
  "There are {n} entries in today’s diary. Edit any of them if the portions changed."
 ],
 "eat.smallGap": [
  "You’re {n} g from your protein goal. That’s a small gap in the log.",
  "Today’s logged protein is close, with {n} g to go.",
  "Your protein target is only {n} g away based on what you’ve logged.",
  "{n} g short of the target. Check the log if you want to see what contributed.",
  "You landed within {n} g of your protein target today.",
  "The protein tally is close to target, with {n} g still on the board."
 ],
 "eat.matchFull": [
  "One serving of the recipe I found could cover it.",
  "I found a one-serving match in Eat Insights.",
  "Chef did the math. One serving of the suggested recipe would cover it.",
  "There’s a recipe idea in Eat Insights that could cover it in one serving.",
  "Want the recipe that fits? The serving details are in Eat Insights.",
  "One serving could do it. The recipe is in Eat Insights."
 ],
 "eat.named": [
  "You’ve named it. Add a photo if you want this meal to stand out in the list.",
  "That name’s in the books. The photo slot is yours to fill if you like.",
  "A photo can help you spot this one next time you look for it.",
  "Want this meal card to show the real dish? There’s a photo option here.",
  "Name chosen. I vote for an actual photo if you have one handy.",
  "The meal can wear your own photo. No imaginary chef portrait required."
 ],
 "sleep.near": [
  "You came within {n} minutes of your sleep goal.",
  "{n} minutes short of your target. That was a close night.",
  "You were close to your goal last night. Want to look at the week?",
  "Your recorded sleep landed just {n} minutes under your goal.",
  "The log says {n} minutes short. Let the whole week have a vote too.",
  "You were {n} minutes shy. Keep whatever helped you get close."
 ],
 "sleep.recovery": [
  "After a shorter night, Bedtime Mode can hold a little quiet for you.",
  "You can try a wind-down before the evening gets away from you.",
  "If tonight needs a softer landing, the bedtime shortcut is ready.",
  "Bedtime Mode is here when you want an easier transition into the night.",
  "There’s a quiet start to bedtime available if it sounds good.",
  "Wind down at your own pace. I’m already wearing my nightcap."
 ],
 "sleep.checkin": [
  "You slept to goal and made time to check in. What did you notice about your energy?",
  "Sleep goal met. Your check-in can help you remember how that felt.",
  "You hit your sleep goal and took stock today. Those two records are good company.",
  "You have sleep and a check-in logged. Keep an eye on how the days feel over time.",
  "There’s a logged check-in to go with a night at goal. Get curious about what helped.",
  "A night at goal and a moment to check in. That’s a good bit of attention to yourself."
 ],
 "sleep.wake": [
  "Your next wake-up time is set. Bedtime gives you a time to work back from.",
  "The sleep plan has your next morning in view.",
  "Your wake-up is in the plan. Check the suggested bedtime if you want to work backward.",
  "Future you put a morning on the calendar. Your sleep plan has the other end of it.",
  "The nightcap knows when tomorrow begins. Your plan can help with tonight.",
  "Your morning time is set. You can take a look at what that makes possible tonight."
 ],
 "progress.noSteps": [
  "No steps are in the latest record. Open Steps if you want to check the source.",
  "The most recent day has no recorded step total yet.",
  "The step history has a gap. Sync or log a total if you have one.",
  "Your steps may still be making their way over. The Steps page can show the current record.",
  "No total on the latest day. I’ll keep the shoes out of the accounting for now.",
  "The latest steps are blank. The history still has earlier days to look back on."
 ],
 "progress.recovery": [
  "You trained on a shorter night. The workout is saved, and a little room to recover is yours.",
  "A short night and training both made it into today’s records. How it felt is worth checking in on.",
  "You logged a workout after less sleep than planned. It’s okay if the rest of today goes at a different pace.",
  "Today’s record has training and a shorter night. See what felt manageable.",
  "A session is done. If you’re after the next win, a quiet evening fits the bill.",
  "Today’s training counted. After a shorter night, rest can count as something you made time for too."
 ],
 "progress.weekClose": [
  "One more workout would meet your weekly goal. You’ve logged {n} so far.",
  "You’re one session from the weekly target. The {n} already logged deserve credit.",
  "There’s one session between your current {n} and the goal. See what fits your week.",
  "The log has {n}, with one to go. It’s useful to know where you stand.",
  "One workout left toward the goal of {goal}. Choose the next one when you’re ready.",
  "Weekly goal’s within one session. Take a look at what you made time for already."
 ],
 "progress.noTraining": [
  "There’s room for a first workout in this week’s log.",
  "No workouts recorded in the last seven days. Start with what fits.",
  "Whenever the next session happens, History has a place for it.",
  "A fresh week of entries can start with one workout.",
  "Your weekly training log is blank. I’m here when there’s a session to count.",
  "No training sessions in this week’s history yet. A short one can still be a start."
 ],
 "progress.up": [
  "Your overall score went up over the previous period. What got easier to repeat?",
  "The overall trend rose. Have a look at which pillars helped.",
  "This period came in higher than the previous one. Give the helpful habits some credit.",
  "The bigger picture moved up. Pick a pillar to see what contributed.",
  "Your recent entries moved the overall score higher. That’s something to look into.",
  "Overall moved up this period. The details can tell you where the change came from."
 ],
 "progress.down": [
  "The overall score dipped from the previous period. The pillars can help you see where.",
  "This period’s score came in lower. Look at the details and see what fit your life this time.",
  "The overall trend eased back a bit. The history can show you what was logged.",
  "A lower overall score is a cue to look closer at the week. Start with one pillar.",
  "Today’s wider view includes an overall dip. Let the records tell you what changed.",
  "The overall comparison is lower this period. There’s room to get curious about why."
 ],
 "zone.lowEnergy": [
  "You logged low energy. A quiet choice is available if you want one.",
  "Battery running low? You can keep the next thing small.",
  "Your energy check-in came in low. You can take a breather at your own pace.",
  "It’s okay to choose the easy chair version of a pause today.",
  "If your energy is low, there’s a wind-down ready for whenever it fits.",
  "A low-energy day is allowed a quieter moment."
 ],
 "zone.highEnergy": [
  "You logged some good energy. What would you like to do with it?",
  "Your energy check-in was on the high side. Take a moment to enjoy that.",
  "A little spark in the check-in today. What do you think helped?",
  "The energy log is looking bright. Save a detail if you’d like to remember why.",
  "You reported plenty of energy. How did the day get there?",
  "You’ve got some charge in the battery today. Give that feeling a nod."
 ],
 "zone.lowFocus": [
  "Focus felt low in your check-in. Want to pause before picking what’s next?",
  "If your attention is all over the place, you can start with one quiet thing.",
  "You logged a scattered sort of day. There’s a place to sit with it for a minute.",
  "Focus was on the low side today. Give yourself a moment away from the next decision.",
  "What’s one thing you could put down for a minute?",
  "Your check-in says focus was tough. A small reset is an option."
 ],
 "zone.highStressAgain": [
  "You already checked in. It’s okay if the next moment is just for you.",
  "Your stress check-in is saved. Take a quieter minute if it feels useful.",
  "You’ve already put words or numbers to the day. You can leave the rest for later.",
  "The record is there. You can give yourself room to sit with it.",
  "It’s enough to have noticed the stress. A gentler few minutes are available whenever you like.",
  "You’ve checked in. There’s time to let things settle."
 ],
 "zone.morning": [
  "Before the day gets loud, how are you feeling?",
  "Morning check-in? You can keep it as short as your first sip of coffee.",
  "Give the morning a moment before it turns into a list.",
  "How much battery did you wake up with?",
  "Start with how you actually feel this morning.",
  "There’s a little time to check in before the day runs away with itself."
 ],
 "zone.midday": [
  "How’s the middle of the day treating you?",
  "Want to check in between things?",
  "If the day turned out differently than planned, there’s room to say so.",
  "Time for a quick battery check, if you want one.",
  "Take a moment to notice what the day has asked of you so far.",
  "What would help the next part of today feel easier?"
 ],
 "eat.repeat": [
  "“{meal}” has made it onto the menu on {n} different days. House special?",
  "I recognize “{meal}”. You’ve logged it on {n} different days.",
  "“{meal}” keeps making the cut. It’s appeared on {n} days in the diary.",
  "“{meal}” is back. That’s {n} different days with it in the log.",
  "Looks like “{meal}” has earned a recurring role. It’s logged on {n} days.",
  "On {n} different days, “{meal}” showed up in the diary. I respect a regular order."
 ]
};
 const histories = new Map();
 const timingLines={
  'home.morning':['Good morning{person}. Take a look at what you’ve got planned today.','Morning{person}. We can start with one thing.','Good morning{person}. I’ve warmed up the dashboard by floating near it.','Morning{person}. What would make today a little easier?'],
  'home.afternoon':['Good afternoon{person}. Want to see how today’s shaping up?','Good afternoon{person}. There’s still room for one small win.','Afternoon{person}. Here’s where things stand today.'],
  'home.evening':['Good evening{person}. Want to check in before calling it a day?','Evening{person}. A quick look at today can be enough.','Good evening{person}. You can leave a little room for yourself tonight.'],
  'home.return':['Good to see you again{person}. Want to start with today’s plan?','Welcome back{person}. Pick whatever fits today.','Hey{person}. Take a moment to see what today needs.'],
  'home.bedtime':['You planned to turn in around {time}. Want to start winding down?','Bedtime is coming up around {time}. I can put a quiet half hour on the screen.','You’ve got {time} in the sleep plan. Bedtime Mode is here if you want it.','Your planned bedtime is {time}. We can make the last part of the day a little quieter.'],
  'home.mealDue':['{meal} is the only planned meal without a log. Want to open your plan?','There’s one entry left on today’s meal plan. Tap to check {meal}.','Your plan has one meal without a log. Want to review what you planned for {meal}?'],
  'home.lastEat':['Three of four pillars are complete. Want to take a look at your food log?','Eat is the last pillar open. If there’s something you meant to log, here’s the diary.','Three pillars are in. The food diary is here if you want to check today’s entries.'],
  'home.lastSleep':['Three pillars are complete. Want to set up tonight’s sleep plan?','Sleep is the last pillar open. Tonight’s plan is something you can do now.','Want to give tonight a head start? The sleep plan is ready when you are.'],
  'home.lastSleepMissing':['Three pillars are complete. If you have last night’s sleep to add, here’s the log.','Sleep is the last pillar open. You can check for last night’s record here.'],
  'home.lastTrain':['Three pillars are complete. Your planned workout is here when you’re ready.','Training’s the last one open. Want to pick up today’s workout?','Three pillars already have a check. If training still fits today, your session is ready.'],
  'home.lastZone':['Three pillars are complete. Want a quiet minute to check in?','Zone is the last pillar open. One honest check-in is plenty.','You’ve finished three pillars. How are you doing behind the rings?'],
  'home.all':['All four pillars are complete. I’d high-five you if I had reliable hands.','Four pillars done. Let yourself enjoy having shown up today.','All four are in. Consider this a tiny floating victory lap.','That’s all four. You can put the checklist down for today.'],
  'zone.reflect':['Want a quiet moment to reflect on what helped today?','You can give one important moment a line in your journal.'],
  'zone.sound':['Want something quiet in the background for a minute?','If a soft landing sounds good, Wind Down is ready.'],
  'sleep.alt':['Want to see what your recorded nights look like together?','See which nights you reached your sleep goal this week.']
 };
 Object.assign(lines,timingLines);

 Object.assign(lines,{
  'home.glow':['Every ring closed. Even our little chef is showing off. What a day!','Look at the light on the water. You closed every ring today.','Everyone’s glowing. I think the chef wants a photo.','Five rings, all yours. I’m doing a tiny victory lap around the trees.'],
  'home.complete':['You’ve ticked every box today. Take a moment to appreciate that.','Every ring closed. Which part of today are you proudest of?','That’s all five. What helped things click today?','You did it. I hope you get a little time to enjoy that feeling.'],
  'home.diary':['You’ve taken care of everything else. Anything to add to today’s food diary?','Your food diary is open if you want to jot down a meal.','Anything you’d like to remember about today’s meals?','Want to add a favorite meal to the diary?'],
  'home.busy':['{workouts} and {steps} steps. How’s the person behind all those numbers feeling?','{workouts} and {steps} steps today. Got a moment for yourself?','{workouts}, {steps} steps. What’s your energy like now?','{workouts} so far. Want to check in while it’s fresh?'],
  'home.busyBank':['{workouts} and {steps} steps including Step Bank. How do you feel?','{workouts} in the log. What’s your energy like now?'],
  'home.restNext':['Recovery counts today. Your next workout is {when}.','Beach chair duty for me. Your next session is {when}.','You planned a break today. Training picks up {when}.'],
  'sleep.run':['You met your sleep goal {n} nights in a row. Last night was {duration}.','{duration} last night makes {n} nights at goal. What helped?'],
  'home.restDay':['You planned a rest day. Want a peek at what’s next?','Today’s yours to take easy. Your next session is in My Plan.','Rest day. I’ll keep an eye on the schedule for you.'],
  'home.sleepRun':['You’ve met your current sleep goal every one of those nights. Last night was {duration}.','{duration} last night. What’s been helping you keep that rhythm?','Another night at your goal. Want to look back at your sleep?'],
  'home.sessions':['{workouts} today. Which part would you like to remember?','{workouts} in the log. Want to see how the week looks?','{workouts} today. I’m impressed, and I float everywhere.','{workouts} logged. How did that last one feel?'],
  'home.night':['{duration} last night. How did you feel when you woke up?','You logged {duration}. Anything you’d like to repeat tonight?','{duration} of sleep. I hope the pillow gets a good review.','{duration} last night. Want a look at the rest of the week?'],
  'home.brief':['You logged {duration}. How’s your energy today?','{duration} last night. Want to make a little more room for sleep tonight?','{duration} in the log. Is that the whole night?'],
  'home.recovered':['Recovery was the plan. You followed it perfectly.','All goals met. I supervised from my beach chair!','You made room for rest and closed every ring.'],
  'home.distance':['{steps} steps. I’d try to keep up, but I’m a little short on feet.','{steps} steps today. What was your favorite part of the walk?','{steps} steps. You’ve reached today’s goal. Want to see your week?'],
  'home.savedSteps':['{steps} steps including Step Bank. Want to see the split?','You used saved steps to reach {steps}. Your bank balance is here.'],
  'home.pause':['You made time to check in. Want a minute to breathe?','You’ve checked in. What would feel good right now?','Your check-in is saved. I can keep you company for a quiet minute.'],
  'home.openDiary':['Anything you’d like to add to today’s food diary?','Your diary’s ready whenever you want to log a meal.','Want to find a favorite from your saved foods?'],
  'home.finished':['Your training ring is closed. Want to see your week?','Training’s checked off. Take a moment to enjoy that.']
 });
 // Shared forest vocabulary. Only the line index and date go into history.
 Object.assign(lines,{
  'pack.hammock':[
   '{fox} has the den. You’ve met your sleep goal. I’ll take the spare hammock.',
   'Your sleep goal is met and {fox} is tucked in. A good day for the blanket crew.',
   'Sleep goal met. {fox} would like to know your secret.'
  ],
  'pack.lotus':[
   '{fox} found a quiet spot by the trail. You’ve checked in. Want to unwind?',
   'You made time to reflect. {fox} and I can keep you company a little longer.',
   'Little paws on the trail, a little time for you. Want a quiet minute with {fox}?'
  ],
  'pack.start':[
   '{fox} picked a trail. I picked a snack. We’re ready whenever you are.',
   'Good morning. {fox} saved you a spot by the river.',
   '{fox} thinks we should follow the butterflies. I like that plan.',
   'A stretch, a sip of water, a little fresh air? {fox} votes for air.',
   'I asked {fox} which way to go. Both ears pointed outside.',
   'No rush. {fox} is busy interviewing a squirrel.',
   'The chef packed a picnic. {fox} volunteered to guard it. Brave choice.'
  ],
  'pack.missing':[
   'No step reading yet. {fox} and I can wait for your tracker.',
   'I don’t see a step count yet. Want to check your steps with {fox}?',
   '{fox} found a trail. I’m still looking for today’s step reading.'
  ],
  'pack.dusk':[
   '{fox} found a cozy spot. The rest of the trail can wait.',
   'The fireflies are out, and {fox} is settling in. You can too.',
   'We can leave the trail right here. Sweet dreams from {fox} and me.',
   'The sleep ghost offered {fox} half a blanket. That’s quite an honor.'
  ],
  'pack.bank':[
   'Step Bank added {used} steps. {fox} calls that a shortcut.',
   '{used} saved steps are helping {fox} along. Thanks, past you.',
   '{fox} found {used} steps in Step Bank. I checked. They’re yours.'
  ],
  'pack.creditReady':[
   'Step Bank helped! Tap the star to help {fox} {dest}.',
   'Saved steps unlocked a star. Tap it to help {fox} {dest}.',
   'A Step Bank shortcut! Tap the star to see {fox} {dest}.'
  ],
  'pack.ready':[
   'Tap the star to help {fox} {dest}.',
   'Ears up! Tap the star to see {fox} {dest}.',
   'The fireflies lit the way. Tap the star to help {fox} {dest}.',
   'A star for those little paws. Tap it to see {fox} {dest}.'
  ],
  'pack.trail0':[
   '{n} until {fox} reaches the river. I’ve packed imaginary sandwiches.',
   '{n} to the river for {fox}. Little walks count too.',
   '{fox} has a nose for adventure. {n} to the first stop.',
   '{n} to the river. {fox} is taking the scenic route.'
  ],
  'pack.trail1':[
   '{fox} is at the river. {n} until the big jump.',
   '{n} until {fox} can jump across. I’ll hold the towel.',
   '{fox} is studying the stepping stones. {n} to the crossing.',
   'I’ve been practicing my splash sound. {n} until {fox} can jump.'
  ],
  'pack.trail2':[
   '{fox} made it across! {n} to the mossy ledge.',
   '{n} to the ledge. {fox} got across with one wet paw.',
   'The river is behind you. {fox} has {n} to the next stop.',
   '{fox} stuck the landing. The training ghost gave it a ten. {n} to the ledge.'
  ],
  'pack.trail3':[
   '{fox} can see the den. {n} to go, at your pace.',
   '{n} to the den. {fox} just spotted the porch light.',
   '{fox} is on the ledge. {n} until those paws can head home.',
   '{n} to the den. The chef left a light on for {fox}.'
  ],
  'pack.den':[
   '{fox} is curled up in the den. You got there together.',
   'One happy fox, four sleepy paws. Good work.',
   'The sleep ghost and {fox} are having a snoring contest. It’s close.',
   'You brought {fox} home. I’ll take the first firefly watch.',
   '{fox} is home. That little sigh was quite a thank-you.',
   'The chef saved a warm spot for {fox}. We saved one for you, too.',
   'Tiny paw prints all the way home. I’m glad I got to see that.'
  ],
  'pack.arrive1':['{fox} found the river! I’m on towel duty.','First stop! {fox} is counting the stepping stones.'],
  'pack.arrive2':['{fox} cleared the river. I got the splash.','That jump! Even our weightlifter stopped to clap for {fox}.'],
  'pack.arrive3':['{fox} reached the ledge. You can see the den from here.','Look at that view! {fox} saved you the best spot.'],
  'pack.first':['You brought {fox} home. I’ll remember those little paw prints.'],
  'pack.together':[
   'All five rings closed and {fox} tucked in. Even the chef has put the spoon down.',
   '{fox} is home, you’ve checked in, and every ring is full. What a day.',
   'All five rings! I’d cheer louder, but {fox} just fell asleep.',
   'Every ring closed. {fox} saved you a seat by the fire.'
  ],
  'pack.walkZone':[
   'A trail for {fox}, a moment for you. I like that balance.',
   '{fox} took the trail. You took time to check in. Both count.',
   'A quiet check-in and a little adventure with {fox}. How does that feel?'
  ],
  'pack.chef':[
   '{fox} keeps visiting the chef. I suspect the smell of toast.',
   'The chef asked for a taste tester. {fox} arrived in record time.',
   'I saw {fox} inspecting the picnic basket. Very thorough work.',
   '{fox} and I offered to do the dishes. Neither of us has thumbs.'
  ],
  'pack.break':[
   'Rest day. {fox} has been appointed keeper of the beach chair.',
   'The weightlifter is on a break. {fox} is guarding the towel.',
   'Rest is in the plan. {fox} found a sunny spot if you want company.'
  ],
  'team.welcome':[
   'Good to see you{person}. We kept a spot for you by the fire.',
   'Welcome back{person}. The chef nearly dropped the spoon when you came in.',
   'There you are{person}. We can start with just today.',
   'I’m glad you’re here{person}. Choose whatever feels right today.'
  ],
  'team.kind':[
   'I’m glad you checked in. You can take a quiet minute here.',
   'You made a little room for yourself. That matters.',
   'I can keep you company for a moment. No need to figure it all out.',
   'The hammock is free. We can take things gently today.',
   'Let’s give everything else a minute. I’m here with you.'
  ],
  'team.workMeal':[
   'Workout logged. Our chef is ready whenever you want to log a meal.',
   'The weights are down. The chef has the diary open for you.',
   'Workout done. The chef would like to know what’s on the menu.'
  ],
  'team.sleepTrain':[
   '{duration} of sleep and a workout logged. The hammock crew sends a high five.',
   'You met your sleep goal and trained today. How did that session feel?',
   'Sleep and training both checked off. The weightlifter wants to borrow your pillow.'
  ],
  'team.quietNight':[
   'You took time to check in. Want to make a little room for rest, too?',
   'The lotus crew passed the torch to the hammock crew. How was your sleep?',
   'A check-in today and a chance to look back at last night. How did it feel?'
  ],
  'team.practice':[
   '{n} days in a row with a check-in. That’s time you made for yourself.',
   'You’ve checked in {n} days running. I’m glad we get these moments.',
   '{n} days of checking in. A few quiet minutes add up.'
  ],
  'team.offDuty':[
   'Rest was on the schedule. The weightlifter is taking beach chair duty seriously.',
   'Our strongest ghost is practicing a very advanced move. Sitting still.',
   'The weights can wait. Today’s plan has room for rest.'
  ],
  'team.meal':[
   'The chef has your meal in the diary. Want to look over the day?',
   'Meal logged. Our chef is taking a tiny bow behind the stove.',
   'Your food diary is up to date with that entry. The chef sends a wave.'
  ],
  'team.week':[
   'Seven days with a check-in. A little time just for you, every day this week.',
   'A whole week of check-ins. I’m glad you made that space for yourself.'
  ]
 });
 function history(){
  const key=(window.EzpzEntry?.key||'ezpz')+':ghost-history';
  if(!histories.has(key)){
   let saved;
   try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
   histories.set(key,saved?.said&&saved?.seen?{...saved,key}:{key,said:{},seen:{}});
  }
  return histories.get(key);
 }

 function persist({key,said,seen,home,offered}){
  try{localStorage.setItem(key,JSON.stringify({said,seen,home,offered}))}catch{}
 }

 function heard(topic){return !!history().seen[topic]}
 function mark(topic){
  const memory=history();
  if(memory.seen[topic])return;
  memory.seen[topic]=true;
  persist(memory);
 }

 function offered(topic){
  const day=history().offered;
  return day?.date===foodDate()&&day.topics.includes(topic);
 }
 function offer(topic){
  if(offered(topic))return;
  const memory=history(),date=foodDate();
  if(memory.offered?.date!==date)memory.offered={date,topics:[]};
  memory.offered.topics.push(topic);
  persist(memory);
 }
 function clock(now=new Date()){
  const minute=now.getHours()*60+now.getMinutes();
  return {minute,part:minute<720?'morning':minute<1080?'afternoon':'evening'};
 }
 function windDown(now){
  const scheduled=window.EzpzSleepCompanion?.bedtime(now);
  if(!scheduled)return null;
  const gap=Math.round((scheduled.date-now)/60000);
  return gap>=-15&&gap<=45?scheduled.label:null;
 }
 function dueMeal(now,day=plannedMeals()[foodDate()]||{}){
  const slots=planMealSlots(day).filter(slot=>plannedRecipe(day[slot]));
  if(slots.length<2)return null;
  const pending=slots.filter(slot=>!homeMealLogged(foodDate(),slot,day[slot]));
  const cutoff={breakfast:630,lunch:870,dinner:1170}[pending[0]];
  return pending.length===1&&clock(now).minute>=cutoff?pending[0]:null;
 }
 function lastFoundation(h,d){
  const complete={
   eat:!h.food.missing?.slice(1).some(Boolean)&&eatScore(h.food,h.goals)>=100,
   sleep:d.sleep!=null&&d.sleep>=d.sleepGoal,
   progress:d.trained||plannedRecovery(d.date),
   zone:cleanZoneLog(state.zoneLog)[d.date]===true
  };
  const missing=Object.keys(complete).filter(k=>!complete[k]);
  if(!missing.length)return 'all';
  if(missing.length!==1)return null;
  const last=missing[0];
  if(last==='progress'&&(!h.plan||h.featured.rest||state.workoutSchedule?.[d.date]==='rest'))return null;
  if(last==='zone'&&d.checked)return null;
  if(last==='eat'&&h.food.missing?.slice(1).some(Boolean))return null;
  return last;
 }
 function nextMarkup(){
  return '<span class="ghost-next-icon" aria-hidden="true">↻</span>'+
   (heard('next-thought')?'':'<span class="ghost-next-hint" aria-hidden="true">Tap for another thought</span>');
 }
 function nextTap(){
  mark('next-thought');
  document.querySelectorAll('.ghost-next-hint').forEach(hint=>hint.remove());
 }

 function noteHome(topic){
  const memory=history(),date=foodDate();
  if(memory.home?.date===date&&memory.home.topic===topic)return;
  memory.home={date,topic};
  persist(memory);
 }
 function daysSinceHome(){
  const last=history().home?.date;
  return last?Math.round((Date.parse(foodDate())-Date.parse(last))/86400000):0;
 }
 function homeTopic(topic){
  const home=history().home;
  return home?.date===foodDate()&&home.topic===topic;
 }

 // Re-rendering keeps the same line. An explicit refresh can advance the visible topic.
 function say(topic,values={},next=false){
  const options=lines[topic];
  if(!options)throw new Error('Unknown companion message: '+topic);
  const date=foodDate();
  const memory=history();
  const last=memory.said[topic];
  const index=!next&&last?.date===date?last.index:((last?.index??-1)+1)%options.length;
  if(next||last?.date!==date){
   memory.said[topic]={date,index};
   persist(memory);
  }
  return options[index].replace(/\{(\w+)\}/g,(_,key)=>String(values[key]??''));
 }

 function bankDiscovery(d){return d.steps>d.goal&&!heard('step-bank')&&!d.bank.enabled}
 function openBank(){
  const first=!heard('step-bank');
  mark('step-bank');
  movementSelectedDate=foodDate();
  tab='movement';
  render();
  const panel=document.getElementById('step-bank');
  if(first&&panel&&state.sleepSpace?.ghost!==false){
   const handoff=document.createElement('p');
   handoff.textContent=say('progress.bankIntro');
   panel.querySelector('.steps-switch')?.after(handoff);
  }
  panel?.scrollIntoView({block:'center'});
  panel?.focus({preventScroll:true});
 }
 document.addEventListener('focusin',event=>{
  if(event.target.closest?.('#step-bank'))mark('step-bank');
 });
 document.addEventListener('click',event=>{
  if(event.target.closest?.('[data-ghost-bank]'))openBank();
 });

 function protein(summary,goals){
  const value=summary.totals[1],goal=goals.protein;
  if(!summary.entries.length||summary.missing[1]||!Number.isFinite(value)||!(goal>0))return null;
  const left=Math.max(0,eatRange(goal,1)[0]-value),percent=left?Math.min(99,Math.round(value/goal*100)):100;
  return {left,percent,summary:left?percent+'% of protein goal · '+left+' g left':'Protein goal met. Chef’s hat off to you!'};
 }
 function idea(summary,goals){
  const p=protein(summary,goals);
  if(eatStatus(summary.totals,goals,summary.missing).items.some((x,i)=>x?.over||i===0&&x?.met)||!p||summary.missing.some(Boolean)||!summary.totals.slice(0,4).every(Number.isFinite))return null;
  const [kcal,,carbs,fat]=summary.totals;
  const budget=goals.calories-kcal;
  if(!Number.isFinite(budget)||budget<=0)return null;
  library??=recipes.map((r,i)=>({i,name:r.name,macros:nutrition(r.ingredients)}));
  const favorites=new Set(state.favouriteRecipes||[]);
  const saved=new Set([...favorites,...cleanFavouriteRecipes(state.cookbookRecipes)]);
  const eaten=new Set(summary.entries.map(e=>e.name));
  if(!p.left){
   // Match the same proportional gap as the diary. Never suggest a partial or unpriced serving.
   const gaps=[['carbs',2,4],['fat',3,9]].map(([key,index,energy])=>{
    const left=eatRange(goals[key],index)[0]-summary.totals[index];
    return {key,index,left,energy,ratio:left/goals[key]};
   }).filter(g=>g.left>=1&&g.ratio>0&&Number.isFinite(g.ratio)).sort((a,b)=>b.ratio-a.ratio);
   const focus=gaps[0];
   if(!focus||budget<focus.left*focus.energy)return null;
   let choice=null,score=-Infinity;
   for(const meal of library){
    const m=meal.macros,amount=m[focus.index];
    if(eaten.has(meal.name)||!m.every(Number.isFinite)||m[0]<=0||m[0]>budget||
       amount<Math.max(1,focus.left*.15)||amount>Math.ceil(focus.left))continue;
    const other=focus.index===2?3:2,room=Math.max(0,(other===3?goals.fat-fat:goals.carbs-carbs));
    if(m[other]>room+(other===3?3:8))continue;
    const rank=amount/focus.left-.2*m[0]/budget+(saved.has(meal.i)?1:0);
    if(rank>score){score=rank;choice={...meal,key:focus.key,after:Math.max(0,Math.ceil(focus.left-amount))}}
   }
   return choice;
  }
  let best=null,rank=Infinity;
  for(const meal of library){
   const [k,g,c,f]=meal.macros;
   if(!g||k>budget||g>p.left+Math.max(4,p.left*.2)||eaten.has(meal.name))continue;
   const score=Math.abs(g-p.left)+(g<p.left?4:0)+Math.max(0,c+carbs-goals.carbs)*.4+Math.max(0,f+fat-goals.fat)-Number(saved.has(meal.i))*3;
   if(score<rank){rank=score;best=meal}
  }
  return best&&{...best,after:Math.max(0,p.left-best.macros[1])};
 }
 function today(){
  const date=foodDate(),index=wellnessIndex(),bank=stepBankLedger(index);
  const steps=selectedWellnessRecord('steps',date,index)?.value,used=bank.applied[date]||0;
  const goal=bank.goals?.[date]||effectiveStepGoal(date);
  const sleepLog=effectiveSleepLog(),sleep=sleepLog[date],sleepGoal=effectiveSleepGoal();
  const check=state.zonePod?.checkins?.[date];
  const gentle=check?.Stress>=7||Number.isFinite(check?.Energy)&&check.Energy<=3;
  const training=dailyTrainingSummary();
  return {date,gentle,training,trained:training.percent===100,checked:state.zoneLog?.[date]===true,
   sleep,sleepGoal,sleepRecords:Object.keys(sleepLog).length,bank,short:sleep>0&&sleep<sleepGoal,steps,used,goal,
   left:steps===undefined&&!used?null:Math.max(0,goal-(steps||0)-used)};
 }
 function sleepTip(d,hasPlan=true){
  if(d.checked&&d.gentle&&hasPlan)return say('team.kind');
  if(!d.sleep)return say(hasPlan?'sleep.wake':'sleep.empty');
  if(hasPlan&&!d.short){
   const log=effectiveSleepLog();let n=0;
   while(n<30&&log[datePlus(d.date,-n)]>=d.sleepGoal)n++;
   if(n>=3)return say('sleep.run',{n,duration:sleepDuration(d.sleep).trim()});
  }
  if(d.short){
   const n=d.sleepGoal-d.sleep;
   if(plannedRecovery(d.date)&&!d.trained)return sleepDuration(d.sleep).trim()+' last night. Rest is already in your plan today.';
   return say(d.trained?(hasPlan?'sleep.trained':'sleep.recovery'):n<=20?'sleep.near':'sleep.short',{n});
  }
  const friend=hasPlan&&window.EzpzEntry?.trailFriend?.(d.date);
  if(friend?.stop===4)return say('pack.hammock',{fox:friend.name});
  if(hasPlan&&d.trained&&!d.short&&!cleanHomeBackground(state.homeBackground).photoId)return say('team.sleepTrain',{duration:sleepDuration(d.sleep).trim()});
  return say(!hasPlan?'sleep.plan':d.checked?'sleep.checkin':'sleep.met');
 }
 window.EzpzCoach={protein,idea,today,sleepTip,say,heard,mark,offered,offer,clock,windDown,dueMeal,lastFoundation,nextMarkup,nextTap,noteHome,daysSinceHome,homeTopic,bankDiscovery,openBank};
})();
