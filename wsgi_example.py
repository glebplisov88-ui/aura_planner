# Содержимое для файла /var/www/<ваш_логин>_pythonanywhere_com_wsgi.py
# (вкладка Web -> ссылка "WSGI configuration file"). Всё остальное в нём можно удалить.
import os
import sys

# 1. Путь к папке проекта (замените USERNAME на ваш логин PythonAnywhere)
project_home = "/home/USERNAME/aura_planner"
if project_home not in sys.path:
    sys.path.insert(0, project_home)

# 2. Пароль на вход (необязательно, но рекомендуется — сайт публичный!)
os.environ["APP_PASSWORD"] = "придумайте-пароль"
# 3. Секрет для cookie-сессий (любая длинная случайная строка)
os.environ["SECRET_KEY"] = "замените-на-длинную-случайную-строку"

from app import app as application  # noqa: E402
