// 각 태그별 고유 색상 정보에 대응하는 코드
const TAG_CLASS = {
    'Python': 't-python',
    'asyncio': 't-asyncio',
    'Java': 't-java',
    'C': 't-c',
    'Godot': 't-godot',
    'GDScript': 't-gdscript',
    'FastAPI': 't-fastapi',
    'Android': 't-android',
    'Linux': 't-linux',
    'Azure VM': 't-azure',
    'Git': 't-git',
    'Claude Code': 't-claude',
    'Raspberry Pi': 't-raspberrypi',
};

// 미등록 태그: null -> CSS 기본값(회색)
export const tagClass = name => TAG_CLASS[name] ?? null;