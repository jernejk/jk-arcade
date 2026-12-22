// How every browser test of Vector Tide starts its browser. Chromium paints in software
// here, and the finished picture is heavy in software. ARCADE_METAL=1 uses the graphics
// chip of a Mac instead, which tells a slow machine from a real fault.
export const launchOptions=engine=>({
 ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{}),
 ...(engine!=='chromium'?{}:process.env.ARCADE_METAL==='1'&&process.platform==='darwin'
  ?{channel:'chromium',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']}
  :{args:['--enable-unsafe-swiftshader']})
});
