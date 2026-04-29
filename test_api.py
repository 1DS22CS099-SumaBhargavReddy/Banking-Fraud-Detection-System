import urllib.request
import json
import urllib.error

data = json.dumps({
    'cc_num': '4532110099887766', 
    'merchant': 'HighRisk Electronic Store', 
    'category': 'shopping_net', 
    'amt': 1500.0, 
    'lat': 40.7128, 
    'long': -74.006, 
    'merch_lat': 45.7128, 
    'merch_long': -100.006
}).encode('utf-8')

req = urllib.request.Request('http://127.0.0.1:8002/api/simulate', data=data, headers={'Content-Type': 'application/json'}, method='POST')

try:
    response = urllib.request.urlopen(req)
    print(response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print('Error details:', e.read().decode('utf-8'))
