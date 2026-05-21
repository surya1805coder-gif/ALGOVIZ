import sys
import re

# 1. SearchingViz.tsx
with open('src/components/SearchingViz.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix imports
text = re.sub(r"import \{ Play, RotateCcw, Info, ChevronDown, Settings, SkipForward, SkipBack, Pause \} from 'lucide-react';\n", "", text)
text = re.sub(r"import \{ SPEED_OPTIONS \} from '../data/algorithms';\n", "", text)
text = re.sub(r"const SPEED_OPTIONS.*?\n", "", text)

# Fix left/right to range
text = text.replace('left !== null && right !== null && idx >= left && idx <= right', 'range[0] !== null && range[1] !== null && idx >= range[0] && idx <= range[1]')

# Fix generateArray size
text = text.replace('generateArray(size,', 'generateArray(array.length,')

# Fix togglePause / isPaused
text = text.replace('onClick={isRunning ? togglePause : startSearch}', 'onClick={startSearch}')
text = text.replace('isRunning && !isPaused ? (', 'isRunning ? (')

# Fix size sliders
text = text.replace('handleSizeChange(parseInt(e.target.value))', 'setArray(generateArray(parseInt(e.target.value), selectedAlgo.id === \'binary\'))')
text = text.replace('value={size}', 'value={array.length}')
text = text.replace('<span>{size}</span>', '<span>{array.length}</span>')

# Fix setTarget
text = text.replace('setTarget(e.target.value)', 'setTarget(parseInt(e.target.value) || 0)')

with open('src/components/SearchingViz.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

# 2. SortingViz.tsx
with open('src/components/SortingViz.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r"import \{ Play, RotateCcw, Info, ChevronDown, Settings \} from 'lucide-react';\n", "", text)
text = re.sub(r"import \{ SPEED_OPTIONS, SIZE_OPTIONS \} from '../data/algorithms';\n", "", text)

with open('src/components/SortingViz.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

# 3. TreeViz.tsx
with open('src/components/TreeViz.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r"import \{ Play, RotateCcw, Info, ChevronDown, Plus, TreePine \} from 'lucide-react';\n", "", text)

with open('src/components/TreeViz.tsx', 'w', encoding='utf-8') as f:
    f.write(text)
