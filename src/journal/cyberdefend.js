const article = {
 id:'cyberdefend',slug:'cyberdefend-backend',name:'CyberDefend Runner',category:'Game development',
 title:'The backend behind CyberDefend Runner',intro:'How a Godot game sends scores to a global leaderboard.',
 alt:'A runner and a diagram connecting the game, player scores and a leaderboard.',
 body:`# The moment a run ends
The player has finished a run. The game knows the score. Somewhere else, another player is looking at a global leaderboard. What needs to happen before those two screens agree?

That gap was my part of CyberDefend Runner, a 3D cybersecurity game built in Godot 4. I worked on the backend for player profiles and the real-time global leaderboard. I connected the game to Supabase over REST, with GDScript on the game side.

# Two clocks
A game measures time in frames. A network request takes as long as the connection, the service and the return journey require. Treating those clocks as interchangeable makes it very difficult to explain what a player should see after a run.

Consider three statements. The run ended. The score reached the backend. The leaderboard on this screen includes the new result. Each can be true while the next is still uncertain. I find that distinction much more useful than describing the whole process as saving a score.

> Godot 4 → REST → Supabase
> Player profile ↔ leaderboard

That is the boundary I worked across. The arrows describe the flow of information. They leave the exact database layout and the frequency of refreshes open.

# Who earned the score?
A profile gives a result context. Imagine a leaderboard containing two players with the same display name. A person reading it might tell them apart by rank, but rank changes during play. Neither of those pieces of information is a reliable way to identify the same person tomorrow.

In a design review I would separate the identity used to associate a score with a player from the name shown beside it. That makes a simple question easier to answer. If somebody changes their display name, which of their previous results should follow them?

# The REST boundary
On the Godot side, a run belongs to the game’s own world of scenes and scripts. A web service needs data it can interpret independently. Connecting those worlds over REST meant thinking in terms of requests and responses as well as game events.

A score illustrates the difference well. A number on screen can be animated, padded with zeroes or surrounded by a label. For a ranking operation what matters is the value and its relationship to a player. Displaying the number and comparing it are separate jobs.

There is also a difference between receiving a response and getting the outcome you wanted. A request can reach a service and still be rejected. That distinction matters when deciding whether to tell a player their score has been recorded.

# When the connection goes quiet
Here is the case I would put first in a test plan. A result reaches the service, but the connection drops before the reply arrives. From the game’s point of view that can look exactly like a request that never arrived at all.

Repeating the request sounds reasonable. The catch is that one run could then become two entries. A possible improvement would be to give each completed run a stable identifier and recognise a repeated submission for that run. I would test that behaviour independently from a player completing two genuine runs with identical scores.

# What does first place mean?
Sorting numbers is only the beginning of a leaderboard. Suppose two people finish with the same score. Should they share a position? Should the next person be second or third? Those choices change what players read even when every stored number is correct.

I would make a tiny example board with a tie at the top, a returning player and somebody who has just completed their first run. Before writing a ranking rule, I would write down the order I expect to see. That gives a designer and a developer something concrete to disagree about.

The live board adds another wrinkle. A player can move down a place without doing anything because somebody else has just improved. The result of the completed run and the current global position deserve different labels.

# Making updates legible
For a future interface pass I would keep the player’s own result visible while the global view catches up. I would also distinguish a board with no entries from one that could not be loaded. The first invites someone to set a score. The second calls for a way to try again.

I would check those states on a small screen with a long player name and with motion reduced. A board that constantly rearranges itself can be difficult to follow. A quiet indication that a position changed might communicate more than animating every row.

# Where I would go next
My next round of work would focus on repeatable tests for delayed responses, duplicate submissions and ties. I would also review which parts of a result the backend can independently verify before accepting it for a shared ranking.

Building this part of CyberDefend Runner gave me a useful way to explain backend work to someone who plays games. When you finish a run, you want to know what you scored, whether it counted and where you stand. Each answer comes from a different point in the journey.`
};
export default article;
