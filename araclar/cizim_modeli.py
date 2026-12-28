# PyTorch ağırlıklarını torch olmadan okuyup ONNX yazar (AnimeGANv2 üreteci, 512x512)
import zipfile,pickle,struct,sys,numpy as np,collections,io
def oku(p):
    z=zipfile.ZipFile(p);pk=[n for n in z.namelist() if n.endswith('data.pkl')][0];root=pk[:-8]
    T={'FloatStorage':np.float32,'LongStorage':np.int64,'HalfStorage':np.float16}
    def rebuild(st,off,size,stride,*a):
        n=int(np.prod(size)) if size else 1
        return np.lib.stride_tricks.as_strided(st[off:],size,[s*st.itemsize for s in stride]).copy()
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2':return rebuild
            if n in T:return n
            if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
            raise pickle.UnpicklingError(m+'.'+n)
        def persistent_load(s,i):return np.frombuffer(z.read(root+'data/'+i[2]),T[i[1]])
    return U(io.BytesIO(z.read(pk))).load()
def vi(n):
    n&=(1<<64)-1;o=b''
    while n>127:o+=bytes([n&127|128]);n>>=7
    return o+bytes([n])
I=lambda f,n:vi(f<<3)+vi(n)
B=lambda f,b:vi(f<<3|2)+vi(len(b))+b
S=lambda f,s:B(f,s.encode())
def tensor(n,a):
    a=np.ascontiguousarray(a);return b''.join(I(1,d) for d in a.shape)+I(2,{'float32':1,'int64':7}[str(a.dtype)])+S(8,n)+B(9,a.tobytes())
def attr(n,v):
    o=S(1,n)
    if isinstance(v,str):return o+S(4,v)+I(20,3)
    if isinstance(v,float):return o+vi(2<<3|5)+struct.pack('<f',v)+I(20,1)
    if isinstance(v,int):return o+I(3,v)+I(20,2)
    return o+b''.join(I(8,x) for x in v)+I(20,7)
class M:
    def __init__(s,w):s.w=w;s.n=[];s.i=[];s.c=0;s.k=set()
    def init(s,n,a):
        if n not in s.k:s.k.add(n);s.i.append(tensor(n,a))
        return n
    def op(s,t,x,**a):
        s.c+=1;o=f't{s.c}';s.n.append(b''.join(S(1,i) for i in x)+S(2,o)+S(3,f'{t}_{s.c}')+S(4,t)+b''.join(B(5,attr(k,v)) for k,v in a.items()));return o
    def pad(s,x,p):  # l,r,t,b
        if not any(p):return x
        return s.op('Pad',[x,s.init('p%d%d%d%d'%p,np.array([0,0,p[2],p[0],0,0,p[3],p[1]],np.int64))],mode='reflect')
    def conv(s,x,k,stride=1):
        w=s.w[k+'.weight'];g=1
        if w.shape[1]==1 and w.shape[0]>1:g=w.shape[0]
        i=[x,s.init(k+'.weight',w)]
        if k+'.bias' in s.w:i.append(s.init(k+'.bias',s.w[k+'.bias']))
        return s.op('Conv',i,kernel_shape=list(w.shape[2:]),strides=[stride,stride],group=g)
    def norm(s,x,k):
        c=len(s.w[k+'.weight']);sh=s.op('Shape',[x])
        y=s.op('Reshape',[x,s.init('duz',np.array([1,1,-1],np.int64))])
        y=s.op('InstanceNormalization',[y,s.init('bir',np.ones(1,np.float32)),s.init('sifir',np.zeros(1,np.float32))],epsilon=1e-5)
        y=s.op('Reshape',[y,sh])
        y=s.op('Mul',[y,s.init(k+'.weight',s.w[k+'.weight'].reshape(c,1,1))]);return s.op('Add',[y,s.init(k+'.bias',s.w[k+'.bias'].reshape(c,1,1))])
    def cnl(s,x,k,stride=1,pad=(1,1,1,1)):
        return s.op('LeakyRelu',[s.norm(s.conv(s.pad(x,pad),k+'.1',stride),k+'.2')],alpha=.2)
    def inv(s,x,k):
        y=s.cnl(x,k+'.layers.0',pad=(0,0,0,0));y=s.cnl(y,k+'.layers.1');y=s.norm(s.conv(y,k+'.layers.2'),k+'.layers.3')
        return s.op('Add',[x,y]) if s.w[k+'.layers.2.weight'].shape[0]==s.w[k+'.layers.0.1.weight'].shape[1] else y
    def buyut(s,x,c,n):return s.op('Resize',[x,'','',s.init(f'b{n}',np.array([1,c,n,n],np.int64))],mode='linear',coordinate_transformation_mode='align_corners')
def yaz(w,p,N=512):
    m=M(w);t=(3,3,3,3);d=(0,1,0,1)
    x=m.cnl('girdi','block_a.0',pad=t);x=m.cnl(x,'block_a.1',2,d);x=m.cnl(x,'block_a.2')
    x=m.cnl(x,'block_b.0',2,d);x=m.cnl(x,'block_b.1');x=m.cnl(x,'block_c.0')
    for i in range(1,5):x=m.inv(x,f'block_c.{i}')
    x=m.cnl(x,'block_c.5');x=m.buyut(x,128,N//2);x=m.cnl(x,'block_d.0');x=m.cnl(x,'block_d.1');x=m.buyut(x,128,N)
    x=m.cnl(x,'block_e.0');x=m.cnl(x,'block_e.1');x=m.cnl(x,'block_e.2',pad=t);x=m.conv(x,'out_layer.0')
    m.n.append(S(1,x)+S(2,'cikti')+S(4,'Tanh'))
    io_=lambda n:S(1,n)+B(2,B(1,I(1,1)+B(2,b''.join(B(1,I(1,q)) for q in(1,3,N,N)))))
    g=b''.join(B(1,n) for n in m.n)+S(2,'cizim')+b''.join(B(5,i) for i in m.i)+B(11,io_('girdi'))+B(12,io_('cikti'))
    open(p,'wb').write(I(1,8)+S(2,'hayri')+B(7,g)+B(8,S(1,'')+I(2,13)))
    print('kullanilmayan',[k for k in w if k not in m.k])
if __name__=='__main__':yaz(oku(sys.argv[1]),sys.argv[2])
