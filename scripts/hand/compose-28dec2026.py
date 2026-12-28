# Builds the preview pages from the site's own pages: keeps every form, table, FAQ and script; new sections go around them.
import re, pathlib, subprocess, sys
R=pathlib.Path(sys.argv[1]); P=R/'public'
git=lambda f: subprocess.run(['git','show','origin/main:public/'+f],cwd=R,capture_output=True).stdout.decode('utf-8').replace('\r\n','\n')
A=lambda n,c='': f'<svg class="arr {c}" aria-hidden="true"><use href="/hand/pen.svg#{n}"/></svg>'
D=lambda n: f'<svg class="doo" aria-hidden="true"><use href="/hand/pen.svg#{n}"/></svg>'
IC='<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>'
pen=lambda w,k='line': f'<span class="pen pen-{k}">{w}</span>'
def sec(t,key):
    m=re.search(r'<section(?=[^>]*(?:id="%s"|class="[^"]*\b%s\b))[^>]*>.*?</section>'%(key,key),t,re.S)
    if not m: raise SystemExit('no section '+key)
    return m[0]
def mark(html,word,kind):
    if word not in html: raise SystemExit('no word '+word)
    return html.replace(word,pen(word,kind),1)
def im(src,w,h,alt,eager=False):
    return f'<img src="{src}" width="{w}" height="{h}" {"fetchpriority=\"high\"" if eager else "loading=\"lazy\""} decoding="async" alt="{alt}">'
def sheet(cls,*a,**k): return f'<span class="sheet {cls}">{im(*a,**k)}</span>'
PAPER=('/hand/paper.webp',904,674,'A supplier\'s PDF tax invoice, example data: Northside Timber &amp; Hardware, INV-20955, four lines of framing, ply, form oil and nails.')
LINES=('/hand/lines.webp',1130,748,'The same bill in PayKicker, example data: each of its four lines coded to an account, a job and GST.')
CHECK=('/hand/check.webp',1150,140,'PayKicker\'s checks on the bill: nothing unusual, not a duplicate, ABN valid, GST reconciles, read cleanly.')
DAYS=('/hand/days.webp',2262,610,'PayKicker Day Summaries, example data: each day\'s orders, sales, refunds, GST, card and cash, posted to MYOB with its invoice number.')
WARN=('/hand/warn.webp',1480,122,'A held day, example data: one day summary needs attention, Tuesday 6 October doesn\'t add up.')
SALES=('/screens/card-sales.webp',1120,841,'One Square day in PayKicker, example data: Thursday 8 October, sales $1,873.00, GST $136.22, posted as MYOB #1201.')
PHONE=('/screens/timesheet-phone.webp',390,912,'A worker\'s phone, example data: site Tower, start 6:00 AM, finish 4:30 PM, 10 hours, Submit day.')
BOARD=('/hand/board.webp',2024,1564,'The rostering board, example data: six sites with their crews and times, and the people still to place.')
REFUSE=('/hand/refuse.webp',1996,132,'A worker refused by the board: he hasn\'t completed the site\'s induction.')
EX='<figcaption>Real screens, example data</figcaption>'
def v_bills(e=False): return f'''<figure class="v v-bills">
        {sheet('s1',*PAPER,eager=e)}{sheet('s2',*LINES,eager=e)}
        <span class="hnote n1">this comes in</span>{A('up','a1')}<span class="hnote n2">this goes to Xero or&nbsp;MYOB</span>{A('drop','a2')}
        {EX}</figure>'''
def v_days(e=False): return f'''<figure class="v v-days">
        {sheet('s1',*DAYS,eager=e).replace('<img ','<picture><source media="(max-width:640px)" srcset="/hand/day-card.webp" width="1076" height="384"><img ',1).replace('</span>','</picture></span>')}<i class="ring" aria-hidden="true"></i><span class="hnote n1">posted while you slept</span>{A('swoop','a1')}
        {sheet('s2',*WARN)}<span class="hnote n2">doesn't add up? It waits for you</span>{A('swoop','a2')}
        {EX}</figure>'''
PAY=f'''<figure class="v v-pay">
        <span class="sheet phone">{im(*PHONE,eager=True)}</span>
        <div><div class="sheet slip" role="group" aria-label="One worker's day as pay lines, example data">
          <p class="slip-h">Mon 12 Oct, Tower<span>pay run</span></p>
          <ul>
            <li><div>Base hourly<br><span>8 hrs, 0.80 to the RDO bank</span></div><b>7.20</b></li>
            <li><div>Overtime 2.0x<br><span><em>EBA rule</em> over 8 hrs</span></div><b>2.00</b></li>
            <li><div>Site allowance<br><span><em>EBA rule</em> per hour, 7.20 + 2</span></div><b>9.20</b></li>
            <li><div>Fares &amp; travel<br><span>daily</span></div><b>1.00</b></li>
            <li><div>Meal allowance<br><span>overtime of 1.5 hrs or more</span></div><b>1.00</b></li>
          </ul></div>
        <p class="hnote">{A('up')}the agreement's rules, already on it</p>
        <p class="ex-line">Real screen and pay lines, example data</p></div>
      </figure>'''
def hero(h1,say,row,fine,v,extra=''): return f'''
<section class="hs hs-hero" aria-labelledby="h-hero">
  <div class="wrap hs-grid">
    <div><h1 id="h-hero">{h1}</h1>
      <p class="say">{say}</p>
      <p class="go-row">{row}</p>
      <p class="fine">{fine}</p>{extra}</div>
    {v}
  </div>
</section>
'''
def split(id,h2,say,v,row='',flip=False,fine=''): return f'''
<section class="hs" id="{id}" aria-labelledby="h-{id}">
  <div class="wrap hs-grid{' flip' if flip else ''}">
    <div><h2 id="h-{id}">{h2}</h2>
      <p class="say">{say}</p>{f'<p class="go-row">{row}</p>' if row else ''}{f'<p class="fine">{fine}</p>' if fine else ''}</div>
    {v}
  </div>
</section>
'''
def mid(id,h2,say,v,row='',fine=''): return f'''
<section class="hs" id="{id}" aria-labelledby="h-{id}">
  <div class="wrap">
    <div class="hs-mid"><h2 id="h-{id}">{h2}</h2><p class="say">{say}</p>{f'<p class="go-row">{row}</p>' if row else ''}{f'<p class="fine">{fine}</p>' if fine else ''}</div>
    {v}
  </div>
</section>
'''
def done(h2,items): return f'''
<section class="hs done" aria-labelledby="h-done">
  <div class="wrap"><h2 id="h-done">{h2}</h2>
    <ul>{''.join(f'<li>{A("tick")}<p><b>{b}</b>{t}</p></li>' for b,t in items)}</ul></div>
</section>
'''
go=lambda href,t='Start free': f'<a class="btn go big" href="{href}"{" rel=\"noopener\"" if href.startswith("http") else ""}>{t}</a>'
tl=lambda href,t: f'<a class="tl" href="{href}">{t}{IC}</a>'
APP='https://app.paykicker.com.au/signup'

# ---------------------------------------------------------------- home
def home(t):
    desk=f'''<figure class="v v-desk">
      <span class="hnote n1">supplier bills, Square days, crew hours&hellip;</span>
      {sheet('s1',*PAPER,eager=True)}{sheet('s2',*SALES,eager=True)}<span class="sheet phone s3">{im(*PHONE,eager=True)}</span>
      {A('drop','a1')}{A('swoop','a2')}
      <span class="end">{pen('Xero or MYOB','ring')}</span>
      {EX}</figure>'''
    jump=f'''
      <nav class="jump" aria-label="What PayKicker posts"><a href="#square">{D('d-square')}Square sales</a><a href="#bills">{D('d-bills')}Supplier bills</a><a href="#crews">{D('d-crews')}Construction crews</a></nav>'''
    b=hero(f'Stop {pen("typing","strike")} into Xero and&nbsp;MYOB.','<b>PayKicker reads the paperwork and posts it for you,</b> coded to the right account, job and GST.',go('/pricing')+tl('#contact','Book a demo'),'No card to start. Built in Melbourne.',desk,jump)
    b+=mid('square',f'Your Square day posts {pen("itself","line")}.','<b>One sales invoice per shop, every night,</b> matched to Square\'s own totals to the cent. Fees and payouts too.',v_days(),go(APP+'?for=square')+tl('/square-sales','How it works'),'Free up to 60 orders a month. No card.')
    b+=split('bills',f'Bills arrive as a PDF and leave {pen("coded","hi")}.','<b>Email the bill in.</b> It is read twice, checked against the supplier\'s ABN and coded line by line, ready for the right person to approve.',v_bills(),go(APP)+tl('/ap-automation','How it works'),True,'14 days free, no card. Then from $9.99 a month inc GST.')
    b+=split('crews',f'A day on the tools becomes the {pen("right pay","line")}.','<b>One tap from the worker, every rule from your EBA.</b> Overtime, RDOs, site allowance and travel are set up once, then applied to every timesheet.',PAY.replace('fetchpriority="high"','loading="lazy"'),go('#contact','Book a demo')+tl('/construction','How it works'),False,'From $24.99 a week. Setup and EBA configuration included.')
    b+=done(f'The {pen("fiddly bits","wave")} are done too.',[('GST and GST-free split','A mixed bill or a mixed day goes to the right tax codes by itself.'),('Duplicates caught','The same invoice twice is flagged before anyone pays it.'),('Payouts settled','Square\'s fees on their own account, the payout as a transfer to your bank.'),('Approvals with limits','Each approver can say yes up to their own limit.'),('Inductions checked','No induction, no spot on the roster.'),('Dockets signed on site','On the phone or by a secure link, then one click to an invoice.')])
    b+=f'''
<section class="hs" id="pick" aria-labelledby="h-pick">
  <div class="wrap"><h2 id="h-pick">Take one. Add the others {pen("later","line")}.</h2>
    <ul class="prods">
      <li>{D('d-square')}<h3>Square sales</h3><p class="cost">Free to start</p><p>Then $9.99 up to 500 orders a month, or $29.99 for unlimited. Any number of shops.</p><p class="go-row">{go(APP+'?for=square').replace(' big','')}</p></li>
      <li>{D('d-bills')}<h3>Supplier bills</h3><p class="cost">From $9.99 a month</p><p>Up to 20 bills. $29.99 up to 100, $69.99 up to 400, $149 up to 2,000. 14 days free first.</p><p class="go-row">{go(APP).replace(' big','')}</p></li>
      <li>{D('d-crews')}<h3>Construction crews</h3><p class="cost">From $24.99 a week</p><p>Per module, or per employee for the full system. No lock-in, and we set it up with you.</p><p class="go-row">{go('#contact','Book a demo').replace(' big','')}</p></li>
    </ul>
    <p class="fine">Square and supplier bill prices are a month, inc GST. PayKicker is independent software and is not affiliated with or endorsed by the CFMEU, MYOB, Xero or Square.</p>
  </div>
</section>
'''
    return b+mark(sec(t,'contact'),'see it','line')

# ---------------------------------------------------------------- supplier bills
def bills(t):
    S=APP+'?for=invoices'
    b=hero(f'Supplier invoices, read and {pen("coded","hi")} into Xero or MYOB.','<b>Email a bill in, or drop in the PDF.</b> Every line comes out coded, with GST split and anything that looks like fraud flagged.',go(S)+tl('#contact','Book a demo'),'14 days free, 8 invoices read, no card. Then from $9.99 a month inc GST.',v_bills(True))
    mail=f'''<figure class="v v-mail"><div class="sheet slip" role="group" aria-label="An email with a bill attached, example">
        <p class="slip-h">Invoice INV-20955<span>To: your invoices address</span></p>
        <p style="margin-top:.875rem">Hi, invoice attached. Thanks, Northside Timber &amp; Hardware</p>
        <span class="clip"><svg class="ic" aria-hidden="true"><use href="#i-doc"/></svg>northside-INV-20955.pdf</span></div>
        {sheet('',*PAPER)}</figure>'''
    b+=split('how',f'Just {pen("email it in","line")}.','<b>You get your own invoices address.</b> Forward bills to it, or upload a PDF or a photo.',mail,flip=True)
    b+=split('checked',f'Two readers check every {pen("figure","ring")}.','<b>The bill is read twice before you see it.</b> The supplier is matched by ABN, and each line is coded the way you coded them last time.',f'''<figure class="v v-strips">{sheet('',*CHECK)}<p class="hnote">{A('up')}all clear, so it moves on</p><span class="sheet" style="--t:1deg">{im(*LINES)}</span></figure>''')
    b+=split('approve',f'The right person says {pen("yes","line")}.','<b>Approve, hold or reject, with the PDF beside the figures.</b> Each approver has their own limit.',f'''<figure class="v v-strips"><span class="sheet" style="--t:-2deg">{im('/hand/say-yes.webp',832,100,'The three buttons an approver sees, example data: Approve your part $1,796.30, Hold, Reject.')}</span><p class="hnote">{A('up')}one press, then it's in Xero or MYOB</p><span class="sheet" style="--t:1.5deg">{im('/screens/card-invoice.webp',1120,839,'The tax invoice panel, example data: $1,796.30 split over two accounts and two jobs.')}</span></figure>''',flip=True)
    b+=f'''
<section class="hs" aria-labelledby="h-stop">
  <div class="wrap"><h2 id="h-stop">The {pen("dodgy ones","wave")} get stopped.</h2>
    <ul class="stick">
      <li><b>Seen this one before</b><p>A duplicate invoice is caught before it is paid twice.</p></li>
      <li><b>That ABN doesn't check out</b><p>An ABN that fails is flagged on the bill.</p></li>
      <li><b>Different bank details</b><p>You are warned when the bank details differ from the ones in your books.</p></li>
    </ul></div>
</section>
'''
    price=sec(t,'pricing'); price=mark(price,'the month you had','line')
    cta=mark(sec(t,'band-cta'),'8 invoices','line')
    return b+price+cta+sec(t,'faq')+mark(sec(t,'contact'),'see it','line')

# ---------------------------------------------------------------- square
def square(t):
    m=re.search(r'<a class="btn go big"[^>]*>Start free</a>',sec(t,'hero'))[0]
    b=f'''
<section class="hs hs-hero" aria-labelledby="h-hero">
  <div class="wrap">
    <div class="hs-mid"><h1 id="h-hero">Your Square sales in MYOB or Xero, {pen("automatically","line")}.</h1>
      <p class="say"><b>Every night, each shop's day goes in as one sales invoice,</b> checked against Square's own totals to the cent.</p>
      <p class="go-row">{m}<a class="tl" href="tel:+61340616223">or call (03)&nbsp;4061&nbsp;6223</a></p>
      <p class="fine">Free up to 60 orders a month. No card to start.</p></div>
    {v_days(True)}
  </div>
</section>
'''
    b+=split('one',f'One day, {pen("one invoice","hi")}.','<b>Sales, refunds, GST, card and cash, all on it.</b> Each shop goes to its own job in MYOB, or its own tracking option in Xero.',f'''<figure class="v v-mail"><span class="sheet" style="--t:2deg">{im(*SALES)}</span><p class="hnote below">{A('up')}a whole day, one invoice</p></figure>''')
    how=mark(sec(t,'how'),'by itself','line')
    lands=re.findall(r'<li><svg.*?</svg><span><b>(.*?)</b>(.*?)</span></li>|<li><span><b>(.*?)</b>(.*?)</span></li>',sec(t,'lands'),re.S)
    items=[((a or c),re.sub(r'^[,:]\s*','',(x or y)).strip()) for a,x,c,y in lands]
    if len(items)!=5: raise SystemExit('lands '+str(len(items)))
    items=[(a,(x[0].upper()+x[1:]) if x[0].islower() else x) for a,x in items]
    b+=how+done(f'What lands in {pen("your books","wave")}.',items).replace('class="hs done"','class="hs done" id="lands"')
    return b+mark(sec(t,'price'),'One price','line')+sec(t,'faq')+mark(sec(t,'band-cta'),'60 orders','line')+mark(sec(t,'contact'),'see it','line')

# ---------------------------------------------------------------- construction
def crews(t):
    b=hero(f'A day on the tools becomes the {pen("right pay line","line")} on your EBA.','<b>Roster the crew, sign dockets on site, and send the pay run</b> to Xero or MYOB in one click.',go('#contact','Book a demo')+tl('/pricing#crew-system','See pricing'),'From $24.99 a week. Setup and EBA configuration included. Or call <a href="tel:+61340616223">(03)&nbsp;4061&nbsp;6223</a>.',PAY)
    b+=mid('features',f'Roster the crew by {pen("6am","ring")}.','<b>Drag people onto today\'s sites and each gets a text.</b> Anyone not inducted is refused on the spot, and expiring tickets are flagged early.',f'''<figure class="v v-roster">{sheet('s1',*BOARD)}{sheet('s2',*REFUSE)}{EX}</figure>''')
    docket=f'''<figure class="v v-mail"><div class="sheet slip" role="group" aria-label="A dayworks docket, example data">
        <p class="slip-h">Dayworks docket<span>Mon 12 Oct, Tower</span></p>
        <ul><li>2 carpenters<b>8.0 hrs each</b></li><li>1 labourer<b>8.0 hrs</b></li><li>Structural ply 17 mm<b>12 sheets</b></li></ul>
        <svg class="signed arr" viewBox="0 0 150 50" aria-hidden="true"><path d="M6 34C16 8 28 6 26 26c-2 16-14 14-8 2 8-14 20-12 22 0 2 10 8 8 12-2 4-8 10-8 10 2s8 8 12-4c3-8 10-8 10 2 1 9 9 7 15-3 8-12 18-6 40-12M18 44c40-6 80-6 118-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
        <p class="ex-line" style="margin-top:.25rem">Signed for the builder</p></div>
        <p class="ex-line">Example data</p></figure>'''
    b+=split('dockets',f'Get the docket {pen("signed on the spot","line")}.','<b>Real hours, plant and materials, signed on your phone</b> or by a secure link. Signed dockets become one invoice, with the signed sheets attached.',docket,tl('/digital-dayworks-docket','More on dockets'),flip=True)
    b+=f'''
<section class="hs done" id="pain" aria-labelledby="h-pain">
  <div class="wrap"><h2 id="h-pain">The agreement is {pen("186 pages","ring")}. You shouldn't need it open.</h2>
    <p class="say"><b>Get one rule wrong and it is back pay.</b> We set your EBA up once, and it is applied to every timesheet, every week.</p>
    <ul class="rule-list" id="compliance" aria-label="Rules the engine applies"><li><span>Overtime</span></li><li><span>Weekends</span></li><li><span>RDOs</span></li><li><span>Allowances</span></li><li><span>Travel</span></li><li><span>Casual loadings</span></li><li><span>Public holidays</span></li></ul>
    <p class="go-row">{tl('/eba-payroll-software','How EBA payroll works')}</p></div>
</section>
'''
    b+=mark(sec(t,'how'),'One week on site','line')+mark(sec(t,'modules'),'or the lot','line')+mark(sec(t,'setup'),'in days','line')+mark(sec(t,'pricing'),'the people you pay','line')
    return b+mark(sec(t,'contact'),'your own EBA','line')+sec(t,'faq')

HEAD='''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@700&amp;display=swap">
<link rel="stylesheet" href="/css/h-theme.css?v=3">
<link rel="stylesheet" href="/css/h-parts.css?v=3">
<script src="/js/h-marks.js?v=1" defer></script>
</head>'''
MAIN={'index.html':home,'ap-automation.html':bills,'square-sync.html':square,'construction.html':crews}
def sales(t):
    b=square(t)
    b=re.sub(r'&amp;utm_[a-z]+=[^"&]*','',b)
    b=b.replace('<a class="tl" href="tel:+61340616223">or call (03)&nbsp;4061&nbsp;6223</a>',tl('#contact','Book a demo'),1)
    return b.replace('<section class="faq"','''<section class="hs" style="padding-top:0"><div class="wrap"><p class="say">Already on another Square app? <a href="/compare/amaka-alternative">Switching from Amaka takes a week</a>, with nothing posted twice. Or see <a href="/integrations#vs-square">PayKicker beside other apps</a>.</p></div></section>
<section class="faq"''',1)
def integrations(t):
    a=t.index('<div class="a-door door-square a-inline">'); z=t.index('<div class="wrap">',t.index('</figure>',a)); 
    z=t.index('  <div class="wrap">\n    <div class="conn-body wide">',a)
    t=t[:a]+'<div class="wrap" style="margin-block:clamp(1.5rem,3vw,2.5rem)">'+v_days()+'</div>\n'+t[z:]
    return re.sub(r'<script src="/js/a-theatre\.js[^\n]*\n','',t)
def new_square(t):
    t=t.replace('https://paykicker.com.au/square-sync','https://paykicker.com.au/square-sales').replace('<meta name="robots" content="noindex, follow">\n','')
    t=re.sub(r'<!-- Google Ads landing page.*?-->\n','<!-- The Square sales page the menu opens (29 Dec 2026). Built from /square-sync, the ad page, which keeps its own ad tags. -->\n',t,flags=re.S)
    t=t.replace('<title>Square Sales into MYOB or Xero, Automatically','<title>Square Sales Sync for MYOB and Xero')
    a=t.index('<svg class="sprite"'); z=t.index('<main id="main">'); t=t[:a]+'<!-- shell:nav --><!-- /shell:nav -->\n'+t[z:]
    a=t.index('<footer class="foot lp-foot">'); z=t.index('</footer>')+9; return t[:a]+'<!-- shell:footer --><!-- /shell:footer -->'+t[z:]
MARKS={'404.html':('Wrong gate','line'),'accountants.html':('from one screen','line'),'delivery-payouts.html':('posted','hi'),'digital-dayworks-docket.html':('ends at the pay run','line'),'eba-payroll-software.html':('gets the agreement right','line'),'integrations.html':('coded','hi'),'join.html':('Join','line'),'nz/index.html':('New Zealand','line'),'partners.html':('earn 15%','hi'),'pricing.html':('the work you do','line'),'status.html':('working','line'),'xero.html':('Xero','hi'),
'compare/amaka-alternative.html':('PayKicker','line'),'compare/approvalmax-alternative.html':('PayKicker','line'),'compare/dext-alternative.html':('PayKicker','line'),'compare/hubdoc-alternative.html':('PayKicker','line'),'compare/lightyear-alternative.html':('$9.99 a month','hi'),'compare/traild-alternative.html':('start today','line'),
'guides/index.html':('guides','line'),'guides/cfmeu-eba-jobs-victoria.html':('how to get one','line'),'guides/cfmeu-eba-pay-calculator.html':('pay calculator','line'),'guides/cfmeu-rdo-calendar-2026.html':('RDO calendar','line'),'guides/cfmeu-site-allowance-fares-travel-2026.html':('the rates','line'),'guides/mixed-gst-invoices.html':('GST-free','hi'),'guides/square-fees-gst-myob-xero.html':('Square fees','line'),'guides/square-myob-retailer-case-study.html':('two shops','line'),'guides/square-to-myob.html':('into MYOB','line'),'guides/supplier-invoice-approval-myob.html':('approval','line'),'guides/supplier-invoice-approval-xero.html':('approval','line')}
n=0
MAIN['square-sales.html']=sales
for f in sorted({*P.rglob('*.html'),P/'square-sales.html'}):
    rel=f.relative_to(P).as_posix(); t=git(rel) if rel!='square-sales.html' else new_square(git('square-sync.html'))
    if rel=='integrations.html': t=integrations(t)
    if rel=='accountants.html': t=t.replace('<symbol id="bm-square" viewBox="0 0 24 24"><path fill="var(--bm-on)"','<symbol id="bm-square" viewBox="0 0 24 24"><path fill="#12293f"')
    if 'a-theme.css' not in t and rel!='index.html': print('left alone:',rel); continue
    if rel=='index.html':
        t=re.sub(r'<link rel="stylesheet" href="/css/home-a\.css[^>]*>\n','',t); t=re.sub(r'<script src="/js/home-a\.js[^\n]*\n','<script src="/js/board.js?v=17"></script>\n',t)
        t=re.sub(r'<noscript><style>\.door-panel.*?</noscript>\n?','',t)
        if 'css/board.css' not in t: t=t.replace('<link rel="stylesheet" href="/css/a-parts.css?v=3">','<link rel="stylesheet" href="/css/board.css?v=1307c09c">\n<link rel="stylesheet" href="/css/a-theme.css?v=3">\n<link rel="stylesheet" href="/css/a-parts.css?v=3">')
    if rel in MAIN: t=re.sub(r'(<main id="main">).*?(</main>)',lambda m:m[1]+MAIN[rel](t)+m[2],t,count=1,flags=re.S)
    elif rel in MARKS:
        w,k=MARKS[rel]; m=re.search(r'<h1[^>]*>.*?</h1>',t,re.S); h=m[0]
        if w not in h: raise SystemExit(f'{rel}: {w!r} not in {h}')
        t=t.replace(h,h.replace(w,pen(w,k),1),1)
    if rel in MAIN: t=re.sub(r'<script src="/js/a-theatre\.js[^\n]*\n','',t)
    t=t.replace('<meta name="theme-color" content="#fafaf8">','<meta name="theme-color" content="#ffffff">')
    if t.count('</head>')!=1: raise SystemExit(rel+' head')
    t=re.sub(r'(<span class="pen [^>]*>[^<]*</span>)([.,?!:])',r'<span class="nb">\1\2</span>',t)
    t=t.replace('</head>',HEAD if rel in MAIN or rel=='integrations.html' else re.sub(r'<link rel="stylesheet" href="/css/h-parts[^>]*>\n','',HEAD))
    t=re.sub(r'<link rel="preload" href="/fonts/archivo[^>]*>\n','',t); f.write_bytes(t.encode('utf-8')); n+=1
print(n,'pages')
