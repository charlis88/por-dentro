import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
SR=32000; rng=np.random.default_rng(7)
def bucle(rpm,seg,sal,brillo,ruido,sub):
    # V8 de cigüeñal cruzado: 8 encendidos cada 2 vueltas; cada lado del escape recibe los pulsos desparejos (de ahí el gorgoteo)
    ciclo=120/rpm; nc=round(seg/ciclo); N=int(round(nc*ciclo*SR)); L=nc*ciclo; lado=[0,1,1,0,1,0,0,1]; gan=[1.0,.86,.94,.78,1.04,.82,.9,.88]; x=np.zeros((2,N))
    t=np.arange(int(.075*SR))/SR
    for c in range(nc):
        for k in range(8):
            t0=(c+k/8)*ciclo+rng.normal(0,.00022); i=int(t0*SR)%N; g=gan[k]*(1+rng.normal(0,.10)); f0=78*(1+rng.normal(0,.03))
            p=np.exp(-t*62)*np.sin(2*np.pi*f0*t)*1.2+np.exp(-t*110)*np.sin(2*np.pi*2.1*f0*t+.4)*.8+np.exp(-t*170)*np.sin(2*np.pi*4.3*f0*t+1)*.55*brillo+np.exp(-t*260)*np.sin(2*np.pi*8.7*f0*t)*.32*brillo
            p+=np.exp(-t*140)*rng.standard_normal(len(t))*ruido*.5; p*=np.minimum(1,t/.0009)*g; idx=(i+np.arange(len(t)))%N; x[lado[k]][idx]+=p
    y=x[0]+.72*np.roll(x[1],int(.0021*SR))
    # tubo de escape: ecos cortos que resuenan
    Y=np.fft.rfft(y); fr=np.fft.rfftfreq(N,1/SR); H=1/(1-.52*np.exp(-2j*np.pi*fr*.0068)*np.exp(-fr/1500)); H*=1+.8*np.exp(-((fr-125)/45)**2)+.55*np.exp(-((fr-330)/90)**2)+.3*brillo*np.exp(-((fr-900)/260)**2)
    H*=(fr/38)**2/(1+(fr/38)**2)/(1+(fr/(2300+2600*brillo))**2)**.9; H*=(1+(fr/170)**1.15)/(1+(fr/1900)**2); y=np.fft.irfft(Y*H,N); y/=np.std(y)*1.5; y=np.tanh(y*1.35+.18)-np.tanh(.18)
    # admisión y mecánica: ruido que sigue el ritmo
    n=np.fft.irfft(np.fft.rfft(rng.standard_normal(N))*np.exp(-((fr-1500)/1100)**2),N); n/=np.std(n); e=np.abs(np.fft.irfft(np.fft.rfft(np.abs(y))*(fr<400),N)); y+=n*e*ruido*.22
    y+=sub*np.sin(2*np.pi*np.arange(N)/N*nc*4)*.18; y-=y.mean(); y/=np.percentile(np.abs(y),99.8)/.86; y=np.clip(y,-.97,.97); wavfile.write(sal,SR,(y*32767).astype(np.int16)); 
    Q=np.abs(np.fft.rfft(y))**2; print(sal,round(N/SR,2),'s rms',round(float(np.std(y)),3),'salto del bucle',round(float(abs(y[0]-y[-1])),3),'enciende a',round(rpm/15),'Hz  energía <250:',round(float(Q[fr<250].sum()/Q.sum()),2),'250-1000:',round(float(Q[(fr>=250)&(fr<1000)].sum()/Q.sum()),2),'>1000:',round(float(Q[fr>=1000].sum()/Q.sum()),2))
bucle(1900,1.9,'/home/claude/carrera/sonidos/v8-bajo.wav',.55,.5,1); bucle(4700,1.7,'/home/claude/carrera/sonidos/v8-alto.wav',1.15,.8,.5)
