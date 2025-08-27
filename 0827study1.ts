//함수를 작성하면 에러체크등을 놓치는 경우가 많았다
//함수를 작성할때 어떠한 공식이 있을까? 하는 고민에서 GPT가 짜놓은 코드들을 보고 어떠한 흐름으로 짜야할까에 대한 고민을 했다.
//해당 작성 방법이 정답은 아니지만, 나름대로의 공식이 될 수 있을 것 같아 예시 코드를 작성해본다.

type GetUserInput = { userId: string };
type UserDTO = { id: string; name: string; team: string };

// class를 활용해 에러를 정의한다. 에러 정의를 통해서 어떤 에러가 발생할 수 있는지 명확히 한다.
class NotFoundError extends Error {}
class ValidationError extends Error {}

// 가장 먼저 필요한 값은 userId다. 즉 userId가 없으면 유저의 정보를 가져올 수 없기때문에 userId가 있는지 먼저 체크한다.
// new를 활용해 인스턴스를 생성하는 경우, 함수 내부에서 에러를 던질 수 있다.
function validateInput(input: GetUserInput) {
  if (!input.userId) {
    throw new ValidationError("userId가 필요합니다.");
  }
}

function makeDisplayName(raw: any): string {
  const first = raw?.firstName || "";
  const last = raw?.lastName || "";
  return [first, last].filter(Boolean).join(" ") || "익명";
}

/* return [first, last].filter(Boolean).join(" ") || "익명 "의 해석 
1. [first, last]: first와 last 변수를 배열을 만든다
2. .filter(Boolean): 배열에서 falsy한 값(예: 빈 문자열, null, undefined 등)을 제거한다.
3. .join(" "): 배열의 요소들을 공백(" ")으로 연결하여 하나의 문자열로 만든다.
4. || "익명": 만약 join 결과가 빈 문자열이라면, "익명"이라는 기본값을 반환한다.

ex) last가 없는 경우(예: { first_name: "길동" }) → ["길동", ""] 이렇게 됨
이때 그냥 join을 하면 "길동 " 이렇게 마지막에 공백이 붙게 된다.
하지만 filter(Boolean)을 사용하면 빈 문자열이 제거되어 ["길동"]이 되고, join을 하면 "길동"이 된다.
즉, filter(Boolean)을 사용함으로써 불필요한 공백을 제거하고 깔끔한 이름을 얻을 수 있다.

*/

// Promise는 “비동기 작업의 결과를 나중에 받겠다” 라는 약속(객체)
// Promise 객체는 지금 당장은 값이 없고, 미래에 resolve(값) 또는 reject(에러)로 채워짐.

export async function getUserProfile(input: GetUserInput, deps: { supabase: any }): Promise<UserDTO> {
  // 입력 검증
  // userId가 없으면 유저 정보를 가져올 수 없기 때문에 가장 먼저 체크한다.
  validateInput(input);

  // 의존성 체크(Supabase 클라이언트가 없으면 실행 불가)
  if (!deps.supabase) {
    throw new Error("superbase 클라이언트가 없습니다.");
  }

  // I/O는 try / catch로 감싸서 에러를 잡아낸다.
  const { data, error } = await deps.supabase
    .from("users")
    .select("id, firstName, lastName, team")
    .eq("id", input.userId) // input.userId 조건으로 검색 (equal)
    .single(); // 결과가 하나만 있어야 한다(userId는 유니크하기 때문에)

  if (error) throw error;
  if (!data) throw new NotFoundError("유저를 찾을 수 없습니다.");

  const name = makeDisplayName(data);
  // 반환
  return { id: data.id, name, team: data.team };
}
