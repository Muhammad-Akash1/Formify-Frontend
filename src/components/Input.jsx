import React, {useId} from 'react'

const Input = React.forwardRef(function Input({
    label,
    name = '',
    placeholder = '',
    type = 'text',
    className = '',
    ...props
}, ref){
    const id = useId();
    return (
        <div className='w-full' >
            {label && <label className='block text-sm font-semibold text-emerald-400 mb-2' htmlFor={id}>{label}</label>}
            <input type={type} placeholder={placeholder} name={name} className={`w-full px-4 py-3 bg-slate-950/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`} ref={ref} {...props} id={id} />
        </div>
    )
})

export default Input
