// All text and settings. Squares are numbered 0-15, row by row.
const C={
pages:['Home','Learn','Try It Lab','Missions','Puzzles','Downloads'],
credit:'Grade 5 · CT & AI Unplugged · CCL, IIT Gandhinagar',
key:[2,5,8,15], faulty:[1,2,5,8],
hook:'Four windows. One secret message.',
question:'Can four windows reveal all sixteen squares?',
example:'MEETMEATTWELVEPM', done:'TMMVEEEWEPEATLMT', secret:'RGBESRYNIXOOUTXN',
reflect:'How many different squares did one window visit? Would a different window visit those same four squares?',
learn:[
['The paper key','A square key has four windows and a TOP tab. Lay it on a 4 × 4 grid. Keep the grid still.'],
['Quarter-turns','Start with TOP up. Turn clockwise by a quarter-turn (90°). Do this three times to use four positions.'],
['Hide a message','Use up to 16 letters, with no spaces or punctuation. Add Xs at the end. Write four letters, left to right and row by row, then turn. Lift the key and read the whole grid row by row.'],
['Read it back','Put the scrambled letters into a blank grid, row by row. Use the same key, starting with TOP up. Read four letters, turn clockwise, and repeat. Then restore spaces and remove padding Xs.']],
missions:[
['Where did the window go?','Pick one window and follow it.'],
['Can the key cover the grid?','Mark every open square 1, 2, 3, then 4. Did any get two numbers or stay empty?'],
['Hide a message','Hide MEET ME AT TWELVE PM.'],
['Swap and read','Rebuild and decode RGBE SRYN IXOO UTXN. The sender added two Xs.'],
['Catch a decoding bug','Read clockwise, then anticlockwise, both from TOP up. Then try starting with TOP pointing right.'],
['Design a key that works','Tally this faulty key, then repair it so each square is seen once.'],
['Write one rule','Write one rule a friend could test.']],
// [question, [right answer first], hint, explanation]
puzzles:[
['How many different squares does one window visit?',['4','2','16'],'Follow one window.','One square for each of the four positions.'],
['Does a different window visit those same four squares on the working key?',['No','Yes','Only after two turns'],'Check your tracing.','Each window has its own set of four.'],
['Does the working key repeat or miss any square?',['No, each is seen once','It misses the corners','It repeats four squares'],'4 windows × 4 positions.','All 16 squares are seen exactly once.'],
['Which groups come from MEET ME AT TWELVE PM?',['MEET / MEAT / TWEL / VEPM','MEET / VEPM / TWEL / MEAT','MEE / TME / ATT / WEL'],'Remove spaces, then count in fours.','Four groups of four letters.'],
['What is the encrypted line for that message?',['TMMV EEEW EPEA TLMT','MEET MEAT TWEL VEPM','TEET MEPL MEEM VWAT'],'Read the full grid row by row.','Row by row gives this line.'],
['What does RGBE SRYN IXOO UTXN say?',['BRING YOUR NOTES','BRING YOUR BOOKS','NOTE YOUR RINGS'],'The first group is BRIN.','BRIN GYOU RNOT ESXX, without the two Xs.'],
['Which order do anticlockwise turns give for the worked grid?',['MEET / VEPM / TWEL / MEAT','MEET / MEAT / TWEL / VEPM','VEPM / TWEL / MEAT / MEET'],'Groups 1 and 3 stay.','Groups 2 and 4 swap.'],
['TOP points right at the start. Which group do you read first?',['MEAT','MEET','TWEL'],'Right is one quarter-turn.','It is the usual second position.'],
['Which squares does the faulty key never show?',['The four corners','The four centre squares','The top row'],'Look at your crosses.','No window is on the corner path.'],
['Which change repairs the faulty key?',['Cover row 1, column 2 and cut a corner','Cover row 2, column 2 and cut a corner','Cut a fifth window'],'Cover a window on a repeated path.','That leaves one window on each path.']],
downloads:[['key','Cut-out key'],['message-grid','Message grid'],['faulty-key','Faulty key'],['tally-sheet','Tally sheet'],['no-scissors-diagrams','No-scissors diagrams']]
};