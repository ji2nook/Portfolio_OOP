export async function loadJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path} 불러오기 실패 (HTTP ${res.status})`);
    return res.json();          // JSON 문법 오류는 SyntaxError
}