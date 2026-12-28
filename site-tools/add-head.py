# puts game-head.html (link preview, icons, address) into the game page: add-head.py <page> <game-head.html>
import sys
p=sys.argv[1];s=open(p).read();h=open(sys.argv[2]).read().strip();a='<title>'
assert s.count(a)==1,'game page title not found, preview not added'
open(p,'w').write(s.replace(a,h+a))
