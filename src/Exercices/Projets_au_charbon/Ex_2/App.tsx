import { useCallback, useEffect, useState } from "react"
import type { JSX } from "react/jsx-dev-runtime";
import "./App.scss"

type Priority = 'low' | 'medium' | 'high'

type Task = {
    createdAt: string,
    description: string,
    done: boolean,
    dueDate: string,
    id: number,
    priority: Priority,
    title: string
}
type InputData = React.ChangeEvent<HTMLSelectElement>

function App() {

    const [taskList, setTaskList] = useState<Task[]>([])
    const [taskListElement, setTaskListElement] = useState<JSX.Element[]>([])
    const [checkcount, setCheckCount] = useState<number>(0)
    const [prioritycount, setPriorityCount] = useState<number>(0)
    const [mainSort, setMainSort] = useState<string>("ALL")
    const [subSort, setSubSort] = useState<string>("DATE")
    const [buttonClass1, setButtonClass1] = useState<string>("selected")
    const [buttonClass2, setButtonClass2] = useState<string>("")
    const [buttonClass3, setButtonClass3] = useState<string>("")


    const getTaskList = useCallback( async () => {
        setTaskList([])
        const recup =  await fetch("https://grippy.learn.pierre-godino.com/api/mock/react-todo")
        const jsonRecup = await recup.json()
        const tasks =  await jsonRecup.tasks
        await tasks.map((item: Task)=> {
            setTaskList((prevState)=> {
                const interArray = prevState
                interArray.push(item)
                return interArray
            })
            if(item.done) {
                setCheckCount((prevstate)=>{
                    return prevstate + 1
                })
            }
            if(item.priority == "low") {
                setPriorityCount((prevstate)=>{
                    return prevstate + 1
                })
            }
            else if (item.priority == "medium") {
                setPriorityCount((prevstate)=>{
                    return prevstate + 2
                })
            }
            else {
                setPriorityCount((prevstate)=>{
                    return prevstate + 3
                })
            }
        })
    },[])

    useEffect(()=>{
        getTaskList()
    },[getTaskList])

    const changeTaskProp = useCallback((item: Task, type: string) => {
        setTaskList((prevState)=> {
            const newArray = prevState
            const findItem = newArray.find((element) =>  element.title == item.title)
            if (findItem) {
                if (type == "CHECK") {
                    findItem.done = !findItem.done
                    if (findItem.done) {
                        setCheckCount((prevstate)=>{
                            return prevstate + 1
                        })
                    }
                    else {
                        setCheckCount((prevstate)=>{
                            return prevstate - 1
                        })
                    }
                }
                else if (type == "PRIORITY") {
                    switch(findItem?.priority) {
                        case "low":
                            findItem.priority = "medium"
                            setPriorityCount((prevstate)=>{
                                return prevstate + 1
                            })
                            break;
                        case "medium":
                            findItem.priority = "high"
                            setPriorityCount((prevstate)=>{
                                return prevstate + 1
                            })
                            break;
                        case "high":
                            findItem.priority = "low"
                            setPriorityCount((prevstate)=>{
                                return prevstate - 2
                            })
                            break;
                    }
                }
            }
            return newArray
        })
    },[])

    useEffect(()=>{
        switch(mainSort){
            case "ALL":
                setButtonClass1("selected")
                setButtonClass2("")
                setButtonClass3("")
                break;
            case "TODO":
                setButtonClass1("")
                setButtonClass2("selected")
                setButtonClass3("")
                break;    
            case "DONE":
                setButtonClass1("")
                setButtonClass2("")
                setButtonClass3("selected")
                break;
        }
    },[mainSort])

    const addTask = useCallback((formData: FormData) => {
        setTaskList((prevState)=> {
            const newArray = prevState
            newArray.push( {
                createdAt: String(new Date().toISOString()),
                description: "",
                done: false,
                dueDate: "",
                id: 0,
                priority: "low",
                title: String(formData.get("title"))
            })
            return newArray
        })
        setPriorityCount((prevstate)=>{
            return prevstate + 1
        })
    },[])

    const removeTask = useCallback((item: Task) => {
        if (item.done) {
            setCheckCount((prevstate)=>{
                return prevstate - 1
            })
        }
        setPriorityCount((prevstate)=>{
            let amount = 1
            if (item.priority == "high") amount = 3
            else if (item.priority == "medium") amount = 2
            return prevstate - amount
        })
        setTaskList((prevState)=> {
            const newArray = prevState
            return newArray.filter((element)=> element.title !== item.title)
        })
    },[])

    const changSubSort = useCallback((selectData: InputData) => {
        setSubSort(selectData.target.value)
    },[])

    const subSorter = useCallback(() => {
        if (subSort == "DATE") {
            const newArray = taskList.sort((a: Task, b: Task)=> Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)) )
            return newArray
        }
        else {
            const newArray = [...taskList].sort((a: Task, b: Task)=> {
                const orders: Record<Priority, number> = { low : 0, medium: 1, high: 2}
                return Number(orders[b.priority]) - orders[a.priority]
            })
            return newArray
        }
    },[subSort, taskList])

    const formatDateWithTime = useCallback((date: Date): string => {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');

        return `${year}/${month}/${day} ${hours}:${minutes}`;
    },[])

    useEffect(()=> {
        if(mainSort == "ALL") {
            setTaskListElement(
                subSorter().map((item, index)=> {
                    let check = false
                    let classTitle = ""
                    if (item.done) {
                        check = true
                        classTitle = "checked"
                    }
                    return (
                        <div key={item.title+"_"+index} className="task">
                            <div className="sub-task">
                                <input type="checkbox" className="checkbox" onChange={()=>changeTaskProp(item, "CHECK")} defaultChecked={check}/>
                                <p className={`title ${classTitle}`}>{item.title}</p>
                            </div>
                            <div className="task-info">
                                <span className="date">{formatDateWithTime(new Date(item.createdAt))}</span>
                                <div className="sub-task">
                                    <button onClick={()=>changeTaskProp(item, "PRIORITY")} className={`priority ${item.priority}`}>{item.priority}</button>
                                    <button onClick={()=>removeTask(item)} className="remove">X</button>
                                </div>
                            </div>
                        </div>
                    )
                })
            )
        }
        else {
            let filter = true 
            if (mainSort == "TODO") {
                filter = false
            }
            setTaskListElement(
                subSorter().filter((item)=> item.done == filter).map((item, index)=> {
                    let check = false
                    let classTitle = ""
                    if (item.done) {
                        check = true
                        classTitle = "checked"
                    }
                    return (
                        <div key={item.title+"_"+index} className="task">
                            <div className="sub-task">
                                <input type="checkbox" className="checkbox" onChange={()=>changeTaskProp(item, "CHECK")} defaultChecked={check}/>
                                <p className={`title ${classTitle}`}>{item.title}</p>
                            </div>
                            <div className="task-info">
                                <span className="date">{formatDateWithTime(new Date(item.createdAt))}</span>
                                <div className="sub-task">
                                    <button onClick={()=>changeTaskProp(item, "PRIORITY")} className={`priority ${item.priority}`}>{item.priority}</button>
                                    <button onClick={()=>removeTask(item)} className="remove">X</button>
                                </div>
                            </div>
                        </div>
                    )
                })
            )
        }
    },[mainSort, checkcount, prioritycount, subSort, subSorter, changeTaskProp, removeTask, formatDateWithTime])

    return (
        <>  <div id="task-manager">
                <h2>Gestionnaire de tâches</h2>
                <form className="form" action={addTask}><input className="input" type="text" name="title" placeholder="Ajouter une tâche..."/><button className="button selected" type="submit">Ajouter</button></form>
                <nav id="navbarre">
                    <div className="sortButtons" key={"Sort Buttons"}>
                        <button className={`button ${buttonClass1}`} onClick={()=>setMainSort("ALL")}>Toutes</button>
                        <button className={`button ${buttonClass2}`} onClick={()=>setMainSort("TODO")}>À Faire</button>
                        <button className={`button ${buttonClass3}`} onClick={()=>setMainSort("DONE")}>Faites</button>
                    </div>
                    <select id="selector" onChange={changSubSort}>
                        <option className="option" value="DATE">Date</option>
                        <option className="option" value="PRIOROTY">Prioriter</option>
                    </select>
                </nav>
                <div id="task-list">
                    <div id="task-contener">
                        {taskListElement}
                    </div>
                </div>
            </div>
      </>
    )
}

export default App