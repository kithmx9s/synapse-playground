"""Optional local Chromium audit. Use synthetic data only."""
import csv
from pathlib import Path
from playwright.sync_api import sync_playwright

evidence = Path('docs/evidence')
evidence.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport=dict(width=1440, height=1024))
    page.set_default_timeout(6000)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.goto('http://127.0.0.1:8000/')
    click, select, js = page.click, page.select_option, page.evaluate
    click('#play')
    page.wait_for_function('historyRows.length >= 3')
    click('#play')
    paused = js('historyRows.length')
    page.wait_for_timeout(200)
    assert paused == js('historyRows.length')
    click('#reset')
    assert page.inner_text('#epoch') == '0'
    page.fill('#limit', '30')
    click('#play')
    page.wait_for_function('historyRows.length === 31')
    click('#pin')
    with page.expect_download() as download:
        click('#csv')
    with open(download.value.path()) as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 31 and rows[-1]['epoch'] == '30'
    mse = float(rows[-1]['validation'])
    assert f'{mse:.4f}' in page.inner_text('#stats')
    assert f'{mse:.4f}' in page.inner_text('#runs')
    assert js('Math.abs(ds.valid.reduce((s,r)=>s+((net.forward(r.x)-r.y)*ds.sd)**2,0)/ds.valid.length-historyRows.at(-1).validation)<1e-12')
    page.hover('#map', position=dict(x=60,y=100))
    assert js("probe.textContent.includes(fmt(net.forward(point(...pos))*ds.sd+ds.mu))")
    page.locator('#net').evaluate("""c => {
      const b=c.getBoundingClientRect(), p=dots[1][2]
      c.dispatchEvent(new MouseEvent('click',{clientX:b.left+p.x*b.width/960,clientY:b.top+p.y*b.height/430}))
    }""")
    assert js("focus.i===2 && document.getElementById('hover').textContent.includes(fmt(net.layers[0].a[2]))")
    page.screenshot(path=evidence/'waves.png',full_page=True)
    click('#reset')
    click('#step')
    select('#lr','0.001')
    select('#batch','16')
    click('#step')
    click('#pin')
    assert page.locator('#runs p').count()==2 and 'mixed schedule' in page.inner_text('#runs')
    click('#clear')
    click('#plus')
    select('#widths select:first-of-type >> nth=0','16')
    assert js('net.dims[1]===16 && dots[1].length===14 && widths.length===3')
    click('#minus')
    for field,value in [('act','Tanh'),('opt','SGD'),('l2','0.01')]:
        click('#step')
        select('#'+field,value)
        assert js('historyRows.length===1')
    for source in ['Saddle','XOR','Rings']:
        select('#source',source)
        click('#step')
        assert js('historyRows.length===2')
    assert js("stats.textContent.includes((100*historyRows.at(-1).accuracy).toFixed(1)+'%')")
    click('#theme')
    assert js("document.body.classList.contains('dark')")
    for width in [1024,390,320]:
        page.set_viewport_size(dict(width=width,height=844))
        print(width, js('[document.documentElement.scrollWidth,document.getElementById("plot").clientWidth,getComputedStyle(state).display]'))
        if width==390:
            page.screenshot(path=evidence/'rings.png',full_page=True)
    page.fill('#limit','0')
    click('#step')
    print('invalid limit',page.text_content('#state'),page.is_visible('#state'))
    page.fill('#limit','30')
    data = 'id,y,x,group\n'+''.join(f'{i},{i%2},{i/3},g{i%3}\n' for i in range(60))
    page.set_input_files('#file',dict(name='demo.csv',mimeType='text/csv',buffer=data.encode()))
    page.wait_for_function("source.value==='Custom CSV'")
    select('#target','1')
    select('#task','Binary')
    assert js('ds.binary && ds.names.length===4')
    for box in page.locator('#checks input').all():
        box.uncheck()
    assert page.is_disabled('#play') and page.is_visible('#error')
    page.locator('#checks input').nth(1).check()
    click('#step')
    assert js('ds.names.length===1 && historyRows.length===2')
    select('#source','Waves')
    session=page.context.new_cdp_session(page)
    for i in range(3):
        session.send('HeapProfiler.collectGarbage')
        print('cycles',i*10,'heap bytes',session.send('Runtime.getHeapUsage')['usedSize'])
        if i<2:
            print('10 reset + step ms',js("""() => {
              let t=performance.now()
              for(let i=0;i<10;i++){reset();tick(false)}
              return performance.now()-t
            }"""))
    print('MSE',mse,requests,errors)
    assert not errors and all(u.startswith(('http://127.0.0.1:8000/','blob:')) for u in requests)
    browser.close()
