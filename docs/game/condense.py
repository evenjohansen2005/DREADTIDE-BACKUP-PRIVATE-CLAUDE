# Prints a script without its pure layout lines (sizes, colours, fonts...), with the real line numbers, so the logic and the texts can be read.
# usage: python docs/game/condense.py <NOW|ORIG> <path under repo> [from] [to]
import re, subprocess, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
which, path = sys.argv[1], sys.argv[2]; a = int(sys.argv[3]) if len(sys.argv) > 3 else 1; b = int(sys.argv[4]) if len(sys.argv) > 4 else 10 ** 9
src = open(os.path.join(ROOT, path), encoding='utf-8', errors='replace').read() if which == 'NOW' else subprocess.run(['git', '-C', ROOT, 'show', 'a089921:' + path], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout
PROPS = r'(Size|Position|AnchorPoint|BackgroundColor3|BackgroundTransparency|BorderSizePixel|BorderColor3|Font|FontFace|TextSize|TextColor3|TextTransparency|TextXAlignment|TextYAlignment|TextWrapped|TextScaled|TextTruncate|TextStrokeTransparency|TextStrokeColor3|RichText|LineHeight|ZIndex|LayoutOrder|CornerRadius|Thickness|ApplyStrokeMode|Parent|ClipsDescendants|AutoButtonColor|ScaleType|SliceCenter|ImageTransparency|ImageColor3|Transparency|Color|Rotation|SortOrder|FillDirection|HorizontalAlignment|VerticalAlignment|Active|Selectable|ScrollBarThickness|ScrollBarImageColor3|CanvasSize|AutomaticSize|AutomaticCanvasSize|Padding|PaddingLeft|PaddingRight|PaddingTop|PaddingBottom|Offset|BorderMode|ScrollingDirection|ResetOnSpawn|IgnoreGuiInset|DisplayOrder|ZIndexBehavior|Visible|CellSize|CellPadding|AspectRatio|MaxSize|MinSize|Enabled|Wraps|StartCorner|FillDirectionMaxCells|ImageRectSize|ImageRectOffset|ScrollBarImageTransparency|ElasticBehavior|TopImage|MidImage|BottomImage|LineJoinMode|GroupTransparency|Interactable)'
drop = re.compile(r'^\s*(local\s+\w+\s*=\s*)?([\w\.\[\]"]+\.)?' + PROPS + r'\s*=\s*[^=].*$')
inst = re.compile(r'^\s*(local\s+\w+\s*=\s*)?Instance\.new\("(UICorner|UIStroke|UIPadding|UIListLayout|UIGridLayout|UIGradient|UIAspectRatioConstraint|UISizeConstraint|UIScale|UITextSizeConstraint|UIFlexItem)"')
out = 0
for i, line in enumerate(src.split('\n'), 1):
    if i < a or i > b: continue
    s = line.rstrip()
    if not s.strip(): continue
    if (drop.match(s) and 'Visible' not in s.split('=')[0]) or inst.match(s): continue
    if s.strip() in ('end', 'end)', '})', '}', '},', 'end,', ')'): continue
    print('%d\t%s' % (i, s[:230])); out += 1
print('# kept', out, 'lines')
