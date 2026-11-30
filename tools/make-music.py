"""Render our own bell arrangement of the traditional We Wish You a Merry Christmas.
No commercial recording or third-party audio sample is used.
"""
from pathlib import Path
from array import array
import math
import random
import wave

RATE = 22050
BEAT = 60 / 126
NOTES = {'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.00,'A4':440.00,'B4':493.88,'C5':523.25,'D5':587.33,'E5':659.25}
MELODY = [
 ('G4',1),('C5',1),('C5',.5),('D5',.5),('C5',.5),('B4',.5),('A4',1),('A4',1),('A4',1),
 ('D5',1),('D5',.5),('E5',.5),('D5',.5),('C5',.5),('B4',1),('G4',1),('G4',1),
 ('E5',1),('E5',.5),('F5',.5),('E5',.5),('D5',.5),('C5',1),('A4',1),('G4',.5),('G4',.5),
 ('A4',1),('D5',1),('B4',1),('C5',2),
 ('G4',1),('C5',1),('C5',1),('C5',1),('B4',2),('B4',1),('C5',1),('B4',1),('A4',1),('G4',2),
 ('D5',1),('E5',1),('D5',1),('C5',1),('G5',1),('G4',1),('G4',.5),('G4',.5),('A4',1),('D5',1),('B4',1),('C5',3)
]
NOTES.update({'F5':698.46,'G5':783.99})
duration = sum(beats for _, beats in MELODY) * BEAT * 2 + 2
samples = [0.0] * int(duration * RATE)

def bell(start, frequency, length, volume):
    begin = int(start * RATE)
    for i in range(min(int(length * RATE),len(samples)-begin)):
        t = i / RATE
        attack = min(1,t/.008)
        value = math.sin(2*math.pi*frequency*t)*math.exp(-3*t)
        value += .32*math.sin(2*math.pi*frequency*2.76*t)*math.exp(-5*t)
        value += .12*math.sin(2*math.pi*frequency*5.4*t)*math.exp(-8*t)
        samples[begin+i] += volume*attack*value

cursor = .15
for repeat in range(2):
    for note, beats in MELODY:
        bell(cursor,NOTES[note],1.5,.28)
        cursor += beats*BEAT

# Gentle three-beat broken chords beneath the melody and light sleigh bells.
chords = [('C4','E4','G4'),('F4','A4','C5'),('D4','F4','A4'),('G4','B4','D5')]
random.seed(12)
for beat in range(int(cursor/BEAT)):
    chord=chords[(beat//6)%len(chords)]
    bell(.15+beat*BEAT,NOTES[chord[beat%3]]/2,1.4,.09)
    begin=int((.15+beat*BEAT)*RATE)
    for i in range(min(int(.1*RATE),len(samples)-begin)):
        t=i/RATE
        samples[begin+i] += .025*random.uniform(-1,1)*math.exp(-45*t)*math.sin(2*math.pi*6500*t)

peak=max(abs(v) for v in samples)
pcm=array('h',(int(max(-1,min(1,v/peak*.78))*32767) for v in samples))
out=Path(__file__).resolve().parents[1]/'assets'/'christmas-bells.wav'
out.parent.mkdir(exist_ok=True)
with wave.open(str(out),'wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(pcm.tobytes())
print(f'{out.name}: {duration:.1f} seconds')
