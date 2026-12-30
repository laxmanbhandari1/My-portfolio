const article = {
 id:'society',slug:'accessibility-first-society',name:'Accessibility first',category:'Accessibility',
 title:'Accessibility first.',intro:'Building SocietysubidhaHub with keyboard navigation from day one.',
 alt:'A laptop with a visible focus outline and a Tab key sketched in blue ink.',
 body:`# Put the mouse aside
Try booking a shared facility without touching your mouse. Move forward with Tab. Move backwards with Shift and Tab. Stop halfway through and look away for a second. When you look back, can you tell which control will respond if you press Enter?

That is the kind of question I wanted to bring to SocietysubidhaHub from the beginning. I built a residential community platform covering facilities, events, amenity booking and complaint tracking. I used HTML, CSS and JavaScript, with ARIA and full keyboard navigation as part of the design.

# Reading and doing
Finding the details of an event is mostly a reading task. Booking an amenity involves making a choice. Checking a complaint means finding a particular piece of information again. All three can live under the same navigation and still demand quite different things from it.

I like to start by saying the task aloud. “I want to know what is happening this weekend” puts the emphasis on dates and event names. “I need to check my complaint” puts it on identifying a record and understanding its current state. Those sentences give me a practical way to review the order of the page.

# What the browser already knows
HTML comes with a surprisingly rich set of behaviours. A link with a destination can take a reader to another page. A button can perform an action. A label can give an input a name. Each choice affects the experience of someone who never sees the visual styling.

Here is a small example from the surrounding portfolio. The notebook uses a native button to return to its contents. The element already participates in keyboard navigation. The text tells the reader what will happen. The same reasoning applies to a booking control.

` + '\n    <button type="button">Contents</button>\n' + `
That example is deliberately small. It shows the markup choice, with the application’s event handler left out. It also gives me a useful question for any custom control. Which behaviours am I now responsible for recreating?

# A visible place on the page
Keyboard focus is a moving point of reference. A person can remember where they left the pointer even after reading a paragraph. When using Tab, they depend on the page showing where the next action will happen. CSS has a very practical job here.

> Tab → next control
> Shift + Tab → previous control

Imagine moving from a white panel to a coloured action button. A focus outline that looks clear against one surface may disappear against the other. I would review the outline on both surfaces, then increase the browser zoom and check whether a nearby container cuts it off.

A second check is to work backwards. Going forwards can feel reasonably natural even with an awkward jump in the sequence. Moving backwards from the final action towards the field you want to correct tends to expose the jump.

# Giving ARIA a job
I used ARIA alongside the underlying HTML. The useful distinction for me is between describing a control and making it work. A description can tell assistive technology that something is expanded. JavaScript still has to make the visible content agree with that description.

Take a hypothetical panel that reveals more information about a facility. I would check the accessible name before opening it, the state after opening it and the next place focus goes. Checking only the first of those can miss a problem that appears as soon as someone starts interacting.

# The part after an action
A booking is a good example of a task where the last click is only half the story. A resident also needs to know whether the request succeeded. An error relevant to one field should give the reader a way to find and correct that field.

For a future pass I would test a deliberately incomplete booking. I would listen to how the problem is announced, check whether the information already entered survives and count how many steps it takes to reach the field that needs attention. These are checks I would run before making any claim about the quality of the whole journey.

# Different ways to check the work
Keyboard testing catches some problems very quickly. It cannot tell me exactly what a screen reader announces. Reading the markup helps me understand the intended structure. It cannot tell me how obvious a focus outline is in bright daylight.

I would pair a keyboard walkthrough with a screen reader session and a review at high zoom. For each one I would use the same short tasks. Find an event, locate a facility, start a booking and check a complaint. Keeping the tasks consistent makes it easier to compare where each approach uncovers friction.

# A small test worth keeping
The most useful habit I take from SocietysubidhaHub is to check a change by trying to finish something. A focus ring is easy to admire in isolation. Its value becomes clear when a resident gets interrupted, returns to the form and can carry on exactly where they left off.`
};
export default article;
