import { test, expect } from "@playwright/test";
for (const [width,height] of [[412,915],[360,640],[844,390]]) {
  test(`mobile HUD has separate regions at ${width}x${height}`, async ({ browser }) => {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
    const page=await context.newPage();
    await page.goto('/');
    await page.getByRole('button',{name:'Mulai perjalanan'}).click();
    await page.getByRole('button',{name:'Masuki Kampung'}).click();
    await expect(page.locator('.hud')).toBeVisible();
    const selectors=['.hud','.toolbar','.objective','.needs','.joystick','.minimap'];
    const boxes=[];
    for(const selector of selectors){
      const box=await page.locator(selector).boundingBox(); expect(box).not.toBeNull();
      boxes.push(box!);
      expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.x+box!.width).toBeLessThanOrEqual(width+1);
      expect(box!.y+box!.height).toBeLessThanOrEqual(height+1);
    }
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j];
      const overlap=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>1 && Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>1;
      expect(overlap,`${selectors[i]} overlaps ${selectors[j]}`).toBe(false);
    }
    await expect(page.locator('.toolbar button')).toHaveCount(6);
    await page.screenshot({path:`docs/screenshots/mobile-layout-${width}x${height}.png`});
    await context.close();
  });
}
