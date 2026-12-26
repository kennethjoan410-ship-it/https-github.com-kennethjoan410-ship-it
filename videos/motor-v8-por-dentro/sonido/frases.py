# Lo que dice Tavo, como sale en los subtítulos (el número después de | = cuántas palabras dichas junta: «V8» son dos).
TX={'T1':'¡Este motor va a explotar once mil veces… antes de que termine este video!',
    'T2':'Ocho cilindros… cuatro y cuatro… ¡en V! ¡Por eso se llama V8!|2',
    'T3':'Y el pistón repite cuatro pasos: chupa, aprieta, ¡pum! y saca el humo.',
    'T4':'¿Y si explotaran los ocho juntos?',
    'T5':'¡Ah, se turnan! Uno, ocho, cuatro, tres, seis, cinco, siete, dos.',
    'T6':'Cuatro en cada vuelta… ¡más de doscientas explosiones por segundo!',
    'T7':'¿Y por qué no se rompe? El aceite casi no deja que los metales se toquen, y el agua se lleva el calor.',
    'T8':'Y a fondo, cada explosión empuja como… ¡un elefante!',
    'T9':'¡Once mil! ¡Y la máquina ni se despeinó!'}
def dichas():   # las palabras una por una, como se oyen
    return {k:[x for w in s.split() for x in (['V','ocho'] if w.endswith('|2') else [w])] for k,s in TX.items()}
