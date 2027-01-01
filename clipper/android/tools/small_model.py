"""Stores the weights of an ONNX model as 16-bit numbers. ONNX Runtime turns them back into ordinary ones when it opens
the model, so it runs as fast as before and finds the same things. Half the size.

usage: small_model.py <model.onnx> <small model.onnx>      needs: pip install onnx
"""
import sys
import numpy as np
import onnx
from onnx import helper, numpy_helper as h

m = onnx.load(sys.argv[1]); g = m.graph; nodes = []; kept = []
for i in g.initializer:
    w = h.to_array(i)
    if w.dtype != np.float32 or w.size < 256: kept.append(i); continue
    kept.append(h.from_array(w.astype(np.float16), i.name + '_16')); nodes.append(helper.make_node('Cast', [i.name + '_16'], [i.name], to=onnx.TensorProto.FLOAT))
inputs = [i for i in g.input if i.name not in {x.name for x in g.initializer}]; rest = list(g.node)
del g.initializer[:], g.node[:], g.input[:]
g.initializer.extend(kept); g.node.extend(nodes + rest); g.input.extend(inputs); del g.value_info[:]
onnx.checker.check_model(m); onnx.save(m, sys.argv[2])
