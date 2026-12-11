import base64  
with open('step2.b64', 'r') as f:  
    exec(base64.b64decode(f.read()))  
