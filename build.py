from pathlib import Path
base=Path(__file__).parent
nav=[('index.html','Home'),('classes.html','Classes'),('approach.html','Approach'),('classroom.html','Classroom'),('enrol.html','Enrol')]
ig='https://www.instagram.com/primary_school_teaching/'
wa='https://wa.me/94778457479'
arrow='<svg class="arrow" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12l8-8M5 4h7v7"/></svg>'
icons=['<path d="M5 12h14M12 5v14"/><circle cx="12" cy="12" r="9"/>','<path d="M4 7c4-2 6-1 8 1 2-2 4-3 8-1v11c-4-2-6-1-8 1-2-2-4-3-8-1zM12 8v11"/>','<path d="M9 4h6m-5 0v7l-5 8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1l-5-8V4M7 16h10"/>']
def icon(i): return f'<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">{icons[i]}</svg>'
def link(url,label,style="button"): return f'<a class="{style}" href="{url}">{label} {arrow}</a>'
def ext(url,label,style="text-link"): return f'<a class="{style}" href="{url}" target="_blank" rel="noopener noreferrer">{label} {arrow}</a>'

# Public posts on @primary_school_teaching chosen for lesson materials and teaching aids.
# No students, names or grades are visible in these. Notes paraphrase the public captions.
# id: (kind, date, title, note, glyph)
P={
 'C8j8bvuIYV9':('reel','JUN 2024','Phonics teaching aids','Reel. Alphabet and phonics aids for early English, from the very basics up to Checkpoint standard.','Aa'),
 'C-yE1kTI9tV':('p','AUG 2024','Cambridge English classes','Physical or online (Zoom) English classes on the Cambridge syllabus, using the Learner’s Books.','Ee'),
 'C-Xtq6AICH8':('p','AUG 2024','Cambridge Primary Mathematics','Maths classes built around the Cambridge Primary Mathematics course books.','÷'),
 'C7a9OM4oaQs':('p','MAY 2024','NHM Mathematics, Grades 1 to 5','Maths tuition from the NHM books, for Grades 1 to 5.','×'),
 'C7wZdiwoCDR':('p','JUN 2024','Checkpoint past-paper practice','Past papers from the earliest years to the latest, for Cambridge Primary Checkpoint.','✎'),
 'DfXr0f9Aq4s':('p','NOV 2026','Tuitions announcement','The most recent class announcement: Checkpoint, Maths, English and Science.','№'),
 'DJ1dYhiNClz':('p','MAY 2025','Science tuitions','Cambridge Primary Science tuitions.','⚗'),
}
def url(i): return f'{ig}{"reel" if P[i][0]=="reel" else "p"}/{i}/'
def card(i,big=False,tone=0):
    kind,date,title,note,glyph=P[i]
    img=base/'assets'/'images'/f'{i}.webp'
    cover=f'<img src="assets/images/{i}.webp" alt="{title}" loading="lazy" width="1000" height="1250">' if img.exists() else f'<p aria-hidden="true">{glyph}</p>'
    return (f'<article class="post tone{tone}{" post-big" if big else ""} reveal"><div class="post-meta"><span>FROM INSTAGRAM</span><span>{date}</span></div>'
      f'<div class="post-cover">{cover}<button type="button" class="button js-embed" data-permalink="{url(i)}" aria-label="Load Instagram post: {title}">Show post {arrow}</button>'
      f'<noscript><a href="{url(i)}">Open on Instagram</a></noscript></div>'
      f'<h3>{title}</h3><p class="post-note">{note}</p>{ext(url(i),"Open original post")}</article>')

subjects=[('Maths','Cambridge Primary Mathematics for Grades 1 to 5, with Checkpoint practice.','C-Xtq6AICH8'),
          ('English','From first phonics to Checkpoint-standard English, in person or on Zoom.','C-yE1kTI9tV'),
          ('Science','Cambridge Primary Science tuitions, with Checkpoint preparation.','DJ1dYhiNClz')]
def cards():
    return ''.join(f'<article class="topic reveal"><div class="topline"><span>0{i+1} / SUBJECT</span>{icon(i)}</div><h3>{n}</h3><p>{d}</p></article>' for i,(n,d,_) in enumerate(subjects))
def heading(num,title,desc): return f'<header class="page-head"><div class="eyebrow"><i></i>{num}</div><h1>{title}</h1><p>{desc}</p></header>'
def footer_cta(title='Find the right class.',txt='Ask about classes'):
    return f'<section class="end-cta reveal"><div><div class="eyebrow"><i></i> NEXT STEP</div><h2>{title}</h2></div>{link("enrol.html",txt,"button light")}</section>'
art='<div class="art" aria-hidden="true"><div class="art-head"><span>FIELD NOTES NO. 01</span><span>CAMBRIDGE<br>PRIMARY</span></div><div class="art-fallback"><b></b><b></b><b></b><b></b></div><canvas id="sculpture"></canvas><div class="art-axis x"></div><div class="art-axis y"></div><div class="art-plus p1">+</div><div class="art-plus p2">+</div><div class="art-foot"><span>FRACTIONS IN MOTION<br>DRAG TO TURN</span><span>● WELLAWATTE<br>COLOMBO 06</span></div></div>'

# Parent messages the tutor shared on her public Instagram Stories ("REVIEWS" highlight).
# Names are left out on purpose. Wording is copied closely, with only light spelling cleanup.
T=[('Maths, Grade 3 · May 2024','“My daughter improved in her maths after coming to your classes… before she was getting 40s, now 70%. From the very first class she is interested in learning maths.”'),
   ('English · Dec 2024','“I’m really happy that my son scored good marks than previous terms. Thanks a lot for the supporting and encouraging in English class works. He is now more capable in doing his works and improved a lot than before.”'),
   ('Maths, Grade 5 · Aug 2024','“He has improved so much than the previous exams and promoted to the next grade. I’m forever grateful for this effort!” The tutor notes classes were online via Zoom.'),
   ('English · Jun 2024','“Your way of teaching method is good miss. Thank you.”')]
def testimonials(n=4,head=True):
    h='<header class="section-head reveal"><div class="eyebrow"><i></i> PARENT MESSAGES</div><h2>In their words.</h2></header>' if head else ''
    q=''.join(f'<figure class="quote reveal"><blockquote>{t}</blockquote><figcaption>Parent · {w}</figcaption></figure>' for w,t in T[:n])
    return f'<section class="section testimonials">{h}<div class="grid two">{q}</div><div class="fine-note">Messages parents sent to Mrs. Raza, shared by her on Instagram Stories. Names are left out. These are her shared stories, not independently verified. {ext(ig,"See her Instagram")}</div></section>'
mapurl='https://maps.google.com/maps?q=Wellawatte%2C%20Colombo%2006&z=15&output=embed'
def mapblock():
    return f'<section class="section mapblock reveal"><div class="eyebrow"><i></i> FIND US</div><h2>Wellawatte, Colombo 06.</h2><p>In-person classes are in the Wellawatte area. The exact address is shared when you confirm a class.</p><div class="map" data-src="{mapurl}"><button type="button" class="button js-map">Load Google Map {arrow}</button></div>{ext("https://www.google.com/maps/search/?api=1&query=Wellawatte%2C+Colombo+06","Open in Google Maps")}</section>'
home=f'''<section class="hero"><div class="hero-copy"><div class="eyebrow"><i></i> WELLAWATTE, COLOMBO 06 <span class="dotsep">/</span> ONLINE</div><h1>Small steps.<br><em>Big ideas.</em></h1><p>Cambridge Primary and Checkpoint tutoring with Mrs. Raza. Study Maths, English and Science in Wellawatte or online.</p><div class="actions">{link('classes.html','Explore classes')}{link('enrol.html','Ask about a class','text-link')}</div></div>{art}</section>
<div class="info-strip"><span>01 / CAMBRIDGE PRIMARY</span><span>02 / CHECKPOINT PRACTICE</span><span>03 / ONLINE & IN PERSON</span></div>
<section class="feature reveal"><div class="feature-copy"><div class="eyebrow"><i></i> FROM HER CLASSROOM</div><h2>Early English,<br><em>with real aids.</em></h2><p>Mrs. Raza shares her teaching aids and lesson materials on Instagram. This reel shows the phonics aids she uses to teach early English.</p><div class="actions">{link('classroom.html','Visit the classroom','text-link')}</div></div><div class="feature-media">{card('C8j8bvuIYV9',True,0)}</div></section>
<section class="section"><header class="section-head reveal"><div class="eyebrow"><i></i> THE SUBJECTS</div><h2>Where we begin.</h2></header><div class="grid three">{cards()}</div></section>
{testimonials(2)}{footer_cta()}'''

def level(name,sub,pts):
    return f'<article class="level reveal"><div class="eyebrow"><i></i> {sub}</div><h2>{name}</h2><ul>{"".join(f"<li>{p}</li>" for p in pts)}</ul></article>'
AD={'Maths':'C-Xtq6AICH8','English':'C-yE1kTI9tV','Science':'science-ad'}
def sub_card(i,n,d,src):
    return f'<article class="topic reveal"><img class="ad" src="assets/images/{AD[n]}.webp" alt="{n} class poster from the tutor’s Instagram" loading="lazy" width="1000" height="1250"><div class="topline"><span>0{i+1} / SUBJECT</span>{icon(i)}</div><h3>{n}</h3><p>{d}</p><div class="topic-links">{link("enrol.html?subject="+n,"Ask about "+n,"text-link")}{ext(url(src),"See a post")}</div></article>'
classes=heading('01 / CLASSES','Choose your<br><em>starting point.</em>','Two levels, three subjects. Message Mrs. Raza to check which class suits your child.')+f'''<section class="grid two levels">{level('Cambridge Primary','LEVEL 01',['Maths, English and Science','Posts mention Grades 1 to 5','Lessons use Cambridge course books'])}{level('Checkpoint','LEVEL 02',['Past-paper practice, earliest years to the latest','Maths, English and Science','Announced for Primary and Secondary'])}</section><section class="grid three subs">{''.join(sub_card(i,n,d,s) for i,(n,d,s) in enumerate(subjects))}</section>
<section class="section split-note reveal"><div class="eyebrow"><i></i> TIMETABLE &amp; FEES</div><div><h2>Ask for the current details.</h2><p>This concept doesn’t list fees or schedules because they haven’t been confirmed. Classes are in Wellawatte, Colombo 06, or online. Mention the grade, subject and format in your message.</p>{link('enrol.html','Send an inquiry','text-link')}</div></section>{mapblock()}{footer_cta('Ready to ask?','Send an inquiry')}'''

def step(n,t,d,src):
    return f'<article class="step reveal"><div class="step-number">{n}</div><div><h2>{t}</h2><p>{d}</p>{ext(url(src),"Source post")}</div></article>'
approach=heading('02 / APPROACH','What the posts<br><em>show us.</em>','Every point here comes from the tutor’s own public Instagram posts, linked beside it. Nothing is invented: no results, no testimonials.')+'<section class="steps">'+step('01','Start from the very basics.','Young learners begin English from first principles, with phonics aids, and work toward Cambridge Primary Checkpoint standard.','C8j8bvuIYV9')+step('02','Learn from the Cambridge books.','Maths and English classes use course books such as Cambridge Primary Mathematics and the Learner’s Books, plus NHM Maths for Grades 1 to 5.','C-Xtq6AICH8')+step('03','Practise with past papers.','Checkpoint preparation includes past papers, from the earliest years to the latest.','C7wZdiwoCDR')+step('04','Choose how to attend.','Classes run in person in Wellawatte or online over Zoom.','C-yE1kTI9tV')+'</section><div class="fine-note">Group size, timetable and fees aren’t stated in the posts, so they aren’t claimed here. Ask on WhatsApp.</div>'+footer_cta('Talk through your child’s next step.')

gal=['C-yE1kTI9tV','C-Xtq6AICH8','C7a9OM4oaQs','C7wZdiwoCDR','C8j8bvuIYV9','DfXr0f9Aq4s']
classroom=heading('03 / CLASSROOM','Notes from<br><em>the classroom.</em>','Lesson materials and teaching aids from Mrs. Raza’s Instagram. Each tile links to the original post.')+f'<section class="grid three gallery">{"".join(card(i,False,n%3) for n,i in enumerate(gal))}</section><div class="fine-note">Instagram content loads only when you choose “Show post”. Posts belong to @primary_school_teaching. {ext(ig,"See all posts")}</div>'+testimonials(4)+footer_cta('Want to join a class?')

enrol=heading('04 / ENROL','Let’s find the<br><em>right class.</em>','Fill in the form and your enquiry opens in WhatsApp to Mrs. Raza, ready to send. This page stores nothing and has no server.')+f'''<section class="enrol-grid"><form class="inq" id="inquiry" data-wa="{wa}" novalidate><label>Parent’s name<input name="parent" autocomplete="name" placeholder="Optional"></label><label>School grade<select name="grade"><option value="">Choose a grade</option>{''.join(f'<option>Grade {g}</option>' for g in range(1,7))}<option>Another grade / not sure</option></select></label><label>Subject<select name="subject"><option value="">Choose a subject</option><option>Maths</option><option>English</option><option>Science</option><option>More than one subject</option></select></label><label>Class format<select name="format"><option>Either is fine</option><option>In person (Wellawatte)</option><option>Online</option></select></label><label>Anything to add<input name="note" placeholder="Optional, e.g. preferred days"></label><div class="draft-wrap"><label for="draft">Your message to WhatsApp +94 77 845 7479</label><textarea id="draft" readonly rows="7"></textarea></div><div class="actions"><button class="button" type="button" id="copy">Copy draft {arrow}</button><a class="button light" id="open" href="{wa}" target="_blank" rel="noopener noreferrer">Send on WhatsApp {arrow}</a></div><p class="subtle" id="status" role="status">This opens WhatsApp with the message filled in. You review it and press Send yourself.</p></form><aside class="enrol-aside"><div class="eyebrow"><i></i> QUICK ANSWERS</div><h2>Before you ask</h2><details><summary>Where are in-person classes?</summary><p>In Wellawatte, Colombo 06. Ask for the exact location when confirming a class.</p></details><details><summary>Are there online classes?</summary><p>Yes, her posts mention online classes on Zoom. Choose Online to ask about sessions.</p></details><details><summary>How do I get the timetable and fees?</summary><p>They aren’t listed here. The draft asks for them directly.</p></details>{ext(ig,"Visit the tutor’s Instagram","text-link")}</aside></section>{mapblock()}'''
pages=[home,classes,approach,classroom,enrol]
for i,((path,title),body) in enumerate(zip(nav,pages)):
    menu=''.join(f'<a href="{u}"'+(' aria-current="page"' if u==path else '')+f'>{l}</a>' for u,l in nav)
    (base/path).write_text(f'''<!doctype html>
<html lang="en" data-page="{title.lower()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#f5f1e7"><title>{title} | Cambridge Tutor, Wellawatte</title><meta name="description" content="Unofficial website concept for Cambridge Primary and Checkpoint tutoring in Wellawatte."><link rel="icon" href="assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/style.css?v=3"><script src="assets/site.js?v=3" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="shell header-inner"><a class="brand" href="index.html" aria-label="Cambridge Tutor home"><svg aria-hidden="true" viewBox="0 0 36 36" width="36" height="36"><rect width="36" height="36" rx="7" fill="#172d26"/><path d="M9.5 23.5l8.5-14 8.5 14z" fill="none" stroke="#def37c" stroke-width="1.5"/><circle cx="18" cy="24" r="4" fill="#def37c"/></svg><span>Cambridge Tutor<small>WELLAWATTE · COLOMBO 06</small></span></a><nav id="main-nav" aria-label="Main navigation">{menu}</nav><button class="sound" aria-pressed="false" type="button" aria-label="Enable interface sound"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zM16 9l5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Sound off</span></button><button class="menu" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button></div></header>
<div class="concept"><div class="shell"><span>PREVIEW</span> Unofficial website concept · Not an official registration page</div></div><main id="main" class="shell">{body}</main>
<footer class="shell footer"><div><b>Cambridge Tutor</b><p>Unofficial website concept for Mrs. Raza. Not an official admissions page. Not affiliated with Cambridge University Press &amp; Assessment.</p></div><a href="{ig}" target="_blank" rel="noopener noreferrer">Instagram {arrow}</a></footer></body></html>''',encoding='utf-8')
