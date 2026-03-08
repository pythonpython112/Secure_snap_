import os
from dotenv import load_dotenv
load_dotenv(override=True)

pwd = os.getenv('EMAIL_HOST_PASSWORD')
print(f'Password length: {len(pwd)}')
print(f'Password value: [{pwd}]')
print(f'Has spaces: {" " in pwd}')
print(f'First 4 chars: {pwd[:4]}')
print(f'Last 4 chars: {pwd[-4:]}')
