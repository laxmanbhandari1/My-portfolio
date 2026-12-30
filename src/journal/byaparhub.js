const article = {
 id:'byaparhub', slug:'building-byaparhub', name:'ByaparHub', category:'Full-stack development',
 title:'Building ByaparHub', intro:'What it takes to build a directory for the global Nepali community.',
 alt:'A Nepali shop connected to its online listing, reviews and an international audience.',
 body:`# A shop without a street address
Imagine trying to recommend a Nepali business to someone who has just moved to your city. You remember the name, roughly where it is and what you liked about it. Your friend needs enough information to find it, decide whether it suits them and make contact. Those are three quite different requests.

I designed, built and launched ByaparHub on my own. It brings business listings, reviews, verified owner dashboards and jobs together for the Nepali diaspora. The part I find most interesting is what happens when the same business appears in all four places.

# One business, several perspectives
Start with a single listing. A visitor reads it as a description of a business. An owner sees information they need to maintain. Someone looking for work wants to understand who is advertising a role. A reviewer wants their experience to be attached to the right place.

Those perspectives helped me think about the product in terms of relationships. If two shops have similar names, a name alone makes a poor link between a review and a listing. If the business changes its name, the review should still make sense. A stable identity matters long after the first version of a page goes live.

# Following the information
The stack I used includes Next.js, Supabase, PostgreSQL and Prisma. A useful way to explain those choices is to follow the information from a visitor’s screen back to the records that give it meaning.

Next.js gives the web application its pages and the code that assembles them. PostgreSQL provides a relational store. Supabase provides services around Postgres, and Prisma gives application code a way to express relationships and work with records. These tools cover different parts of the same journey.

> Business → listing → reviews and jobs

That line is a reading guide to the product. It leaves out the details of the physical schema. In particular, the fact that a page displays reviews alongside jobs does not tell you how many queries were needed to put them there.

# What verification means
A verified owner dashboard makes a promise about who is looking after a listing. That promise has limits. Confirming that somebody represents a business tells a visitor very little about whether they will enjoy a meal there or whether a vacancy is right for them.

I think of the owner’s description and a customer’s review as two voices on the same page. It should be easy to tell them apart. An owner has a good reason to correct an address. Giving that same person editorial control over a customer’s opinion would change what a review means.

For a technical review, I would trace an edit from the dashboard to the point where it is accepted. What happens if a signed-in owner requests a change to another listing? A hidden edit button alone cannot answer that question. The decision belongs where the change is authorised.

# The lifetime of a vacancy
A job advert has a much shorter useful life than a business profile. A restaurant might trade for years and fill a kitchen vacancy within days. Linking the two is useful precisely because the reader can move from a temporary opportunity to a longer history.

Here is a small design exercise I like. Take a vacancy that has closed and imagine arriving through an old link. A blank page leaves you guessing. A message explaining that applications have closed, alongside a way back to the business, gives that link a useful second life. That is a refinement I would like to explore.

# A directory on a small screen
On a phone a long directory can turn into a succession of nearly identical names. I would test the layout by asking someone to distinguish between two similar businesses, visit one and return to the same place in the list. A lost scroll position can undo several minutes of careful comparison.

The same exercise is useful with a keyboard. Listen to the links without the surrounding copy. If every one sounds like “read more”, a person navigating by links has to rebuild the context each time. Putting the business name into the link gives them a much better starting point.

# What I would measure next
I would begin with a small set of journeys. Find a particular business. Read what customers say. Follow a vacancy back to its employer. Then repeat the exercise with a slow connection and an unusually long business name. I would record where people hesitate as well as where a request takes time.

On the data side, I would examine what a listing summary actually needs before changing any queries. A directory entry may need a name and a short description, while a detailed profile can justify more information. Measuring the difference would help me decide whether to change the data being requested or the way it is presented.

# The handover
Working across the whole product meant I could follow a decision from a database relationship all the way to the words on a screen. That is the part of building ByaparHub I want to carry into other projects. A useful directory lets a person pass on a recommendation with confidence, even when they are thousands of miles away.`
};
export default article;
