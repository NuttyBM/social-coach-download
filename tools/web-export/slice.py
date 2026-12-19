import re,sys,os
SRC=sys.argv[1]; OUT=sys.argv[2]
files="Model ContentA ContentB Learn AcademyContent KidsContent Focus Styles SalesPsych Hormozi".split()
keep=re.compile(r'^(val |data class |private val |private fun |private const |fun (t|s|kidType|adultStyle|styleName)\()')
for f in files:
    lines=open(f"{SRC}/{f}.kt").read().split("\n")
    blocks=[];cur=None
    for ln in lines:
        top = ln and not ln[0].isspace() and not ln.startswith((")","}","//","/*"," *","*/","@")) and not ln.startswith("package") and not ln.startswith("import")
        if ln.startswith("@Composable"): top=True
        if top:
            if cur: blocks.append(cur)
            cur=[ln]
        elif cur is not None: cur.append(ln)
    if cur: blocks.append(cur)
    out=["package com.drew.socialskills"]
    for b in blocks:
        if keep.match(b[0]) and not b[0].startswith("private val closerKeys"): out+=b
    open(f"{OUT}/{f}.kt","w").write("\n".join(out)+"\n")
